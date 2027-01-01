/* ------------------------------------------------------------------
   TARJETAS
   Una tarjeta por artículo del núcleo (src/data/tarjetas.js), con los
   datos que faltan en huecos. En cada hueco se elige entre tres, o se
   dice de memoria y se destapa (se cambia en la propia tarjeta).
   Registro en state.tarjetas[clave] = { v, f, ultima, d, c }:
     v, f → veces que ha salido y veces que se ha fallado algo;
     d    → por hueco, aciertos seguidos a la primera en rondas de días distintos (hasta SABIDO);
     c    → última vez que se preguntaron todos los huecos.
   Un dato con SABIDO aciertos sale ya puesto y solo se preguntan los demás, para no repetir siempre
   lo mismo. Pasados CADUCA días se vuelve a preguntar todo una vez, por si se ha olvidado.
   Acertarla entera no da el artículo por aprendido (eso solo lo hace
   una pregunta del test); fallarla lo trae a la sesión siguiente.
   ------------------------------------------------------------------ */
import { NUCLEO, UNIDAD, unidadDe, empezada, superada } from "./nucleo.js";
import { TARJETAS } from "../data/tarjetas.js";
import { versionDe } from "../data/reescritas.js";

const DIA = 86_400_000;
export const SABIDO = 2;
const CADUCA = 14 * DIA;
export { TARJETAS };

// Parte un texto en trozos: los que van entre {{ }} son huecos, con la correcta (t) y las opciones (la correcta, primero).
export const partir = (texto) => texto.split(/(\{\{.*?\}\})/).filter(Boolean)
  .map((t) => {
    if (!t.startsWith("{{")) return { t, hueco: false };
    const opciones = t.slice(2, -2).split("|");
    return { t: opciones[0], hueco: true, opciones };
  });

// Cuántos huecos tiene una tarjeta. Se numeran en el orden en que salen, frase a frase.
export const numDatos = (clave) => (TARJETAS[clave] || []).flatMap(partir).filter((x) => x.hueco).length;
// Cómo va cada dato de una tarjeta. De las tarjetas guardadas antes de llevar la cuenta por dato solo se sabe si se
// falló algo: si nunca, cuentan los aciertos enteros.
export function datosTarjeta(clave, t) {
  const n = numDatos(clave);
  if (!t) return { d: Array(n).fill(0), c: 0, ultima: 0 };
  if (Array.isArray(t.d) && t.d.length === n) return { d: t.d, c: t.c || 0, ultima: t.ultima || 0 };
  return { d: Array(n).fill(t.f ? 0 : Math.min(t.v || 0, SABIDO)), c: t.ultima || 0, ultima: t.ultima || 0 };
}
// Huecos que ya se saben y salen puestos (ninguno si toca repasar la tarjeta entera).
export function datosPuestos(clave, t, ahora = Date.now()) {
  const { d, c } = datosTarjeta(clave, t);
  return ahora - c > CADUCA ? [] : d.flatMap((x, i) => (x >= SABIDO ? [i] : []));
}
export const quedaAlgo = (clave, t, ahora) => datosPuestos(clave, t, ahora).length < numDatos(clave);
export const datosSabidos = (tarjetas = {}) => NUCLEO.reduce((s, u) => s + datosTarjeta(u.clave, tarjetas[u.clave]).d.filter((x) => x >= SABIDO).length, 0);
// Datos de una tarjeta tras una ronda. antes: datosTarjeta al empezarla; primeros: cómo salió cada hueco la primera vez.
// Repetirla el mismo día no suma: saberlo es acertarlo otro día.
const trasRonda = (antes, primeros, ahora) => {
  const d = antes.d.map((x, i) => (primeros[i] === undefined ? x : !primeros[i] ? 0 : ahora - antes.ultima < DIA / 2 ? Math.max(x, 1) : Math.min(SABIDO, x + 1)));
  return { d, c: d.every((_, i) => primeros[i] !== undefined) ? ahora : antes.c };
};

// Las frases de una tarjeta en las que se falló algún hueco (fallado: número → sí o no), en trozos con el dato
// fallado marcado y sin lo que queda lejos por delante y por detrás.
const CERCA = 60;
const delante = (t) => (t.length > CERCA ? `…${t.slice(-CERCA).replace(/^\S*\s/, "")}` : t);
const detras = (t) => (t.length > CERCA ? `${t.slice(0, CERCA).replace(/\s\S*$/, "")}…` : t);
export const frasesFalladas = (clave, fallado) => {
  let n = -1;
  return (TARJETAS[clave] || []).flatMap((frase) => {
    const trozos = partir(frase).map((x) => ({ t: x.t, mal: x.hueco && fallado((n += 1)) }));
    const a = trozos.findIndex((x) => x.mal), z = trozos.map((x) => x.mal).lastIndexOf(true);
    if (a < 0) return [];
    const junto = (l) => l.map((x) => x.t).join("");
    return [[{ t: delante(junto(trozos.slice(0, a))) }, ...trozos.slice(a, z + 1), { t: detras(junto(trozos.slice(z + 1))) }]];
  });
};

// Las reglas de los repasos llevan en mayúsculas y con cifras lo que hay que recordar: eso es lo que se tapa.
// Lo que va en mayúsculas justo antes de dos puntos («RETRACTO:», «PÚBLICOS:») es la etiqueta que dice de qué
// se habla y se deja a la vista, salvo que sea el dato de una frase («solo de PRESERVACIÓN: …»).
const SIGLAS = new Set("VPO BON PGM CTE DB SI SUA HS HE HR SE POT AEP LF DF LOE NUG BIC IPC IEE UE PSIS SNU PEAU PEM COT ABC DE BIE RITE RDL ETN PN MDT VT VP TAN CCAA VEI LEIG".split(" "));
const DATO = /(?<![\p{L}\d.,/])(\p{Lu}{2,}(?:\s+(?:(?:Y|O|DE|LA|EL|DEL|EN|NI|SIN|CON|SU)\s+)*\p{Lu}{2,})*|\d[\d.,]*(?:\s?(?:%|m²|m|cm|€|kPa)|\s(?:años?|meses|mes|días|plazas?|viviendas?|personas|dormitorios|veces|piezas))?)(?![\p{L}\d/²]|\.\d|\.º|\.ª)/gu;
const ES_CITA = /(?:\b[Aa]rts?\.(?:\s?\d[\d.]*,?)*(?:\s[ya])?|n\.º|\bapdo\.?|\btabla|\bletras?|\banexo|\bsubárea|\bPN|\bPOT|\bmapa|\bLF|\bDF|\bLey|\bSI|\bdel|\()\s*$/;
const ES_DATO_EN_FRASE = /(?:\bque sea|\bsolo de|\ben)\s+$/i;
const esEtiqueta = (t, antes, despues) => !/\d/.test(t) && /^(?:\s*\([^)]*\))?:/.test(despues) && !ES_DATO_EN_FRASE.test(antes);
export const taparRegla = (texto) => {
  const out = []; let i = 0;
  for (const m of texto.matchAll(DATO)) {
    const antes = texto.slice(0, m.index); const t = m[1].replace(/[.,]$/, "");
    if (/^\p{Lu}/u.test(t) ? t.split(/\s+/).every((w) => SIGLAS.has(w)) : ES_CITA.test(antes) && !/[%m€\s]/.test(t)) continue;
    if (esEtiqueta(t, antes, texto.slice(m.index + t.length))) continue;
    const entre = texto.slice(i, m.index), ultimo = out[out.length - 1];
    if (ultimo?.hueco && /^\s*$/.test(entre)) ultimo.t += entre + t; // «2» «MESES» van en el mismo hueco
    else { if (entre) out.push({ t: entre, hueco: false }); out.push({ t, hueco: true }); }
    i = m.index + t.length;
  }
  if (i < texto.length) out.push({ t: texto.slice(i), hueco: false });
  return out;
};

// Artículos que se fallaron, se dejaron en blanco o se dudaron en una tanda guardada. Los acertados con duda no
// repiten tarjeta si ya se hizo en los RECIENTE días anteriores a la tanda.
const RECIENTE = 3 * DIA;
export function flojosDeSesion(sesion, porId, tarjetas = {}) {
  const claves = new Set();
  const reciente = (k) => { const hace = sesion.fecha - (tarjetas[k]?.ultima || 0); return hace > 0 && hace < RECIENTE; };
  for (const d of sesion?.detalle || []) {
    const q = versionDe(porId.get(d.id), sesion.fecha); const k = unidadDe(q);
    if (k && (d.r !== q.c || d.s === "ciegas" || (d.s === "dudo" && !reciente(k)))) claves.add(k);
  }
  return [...claves];
}

// Tarjetas sueltas: antes lo que más cae y más se falla, y lo que hace más que no se ve. Las que tocan
// en la sesión de hoy se dejan fuera si aún no se ha hecho, para que la pregunta mida lo que se sabe.
export function elegirTarjetas({ nucleo = {}, tarjetas = {}, n = 10, ahora = Date.now(), evitarHoy = false }) {
  const fin = new Date(ahora); fin.setHours(23, 59, 59, 999);
  const puntos = (u) => {
    const r = nucleo[u.clave], t = tarjetas[u.clave];
    const fallo = r?.v ? (r.f + 1) / (r.v + 2) : 0.4;
    const dias = Math.min(10, (ahora - Math.max(r?.ultima || 0, t?.ultima || 0)) / DIA);
    return (u.valor + 0.15) * (superada(r) ? 0.5 : 1) * fallo * dias * (t?.f && t.f * 2 >= t.v ? 1.5 : 1);
  };
  const libres = NUCLEO.filter((u) => empezada(nucleo[u.clave]) && quedaAlgo(u.clave, tarjetas[u.clave], ahora) && !(evitarHoy && nucleo[u.clave].proxima <= fin.getTime()) && ahora - (tarjetas[u.clave]?.ultima || 0) > DIA / 2);
  return libres.sort((x, y) => puntos(y) - puntos(x)).slice(0, n).map((u) => u.clave);
}

export const tarjetasDeTema = (tema) => NUCLEO.filter((u) => u.tema === tema).sort((x, y) => y.valor - x.valor).map((u) => u.clave);
export const temasConTarjetas = () => [...new Set(NUCLEO.map((u) => u.tema))];

// Guarda una ronda: respuestas = { clave: true si se sabía a la primera }. datos (opcional) = { clave: { antes, primeros } },
// para la cuenta de cada dato; se calcula desde el principio de la ronda, así que guardarla dos veces no suma de más.
export function anotarTarjetas(state, respuestas, datos = {}, ahora = Date.now()) {
  const tarjetas = { ...(state.tarjetas || {}) }, nucleo = { ...(state.nucleo || {}) };
  for (const [clave, sabia] of Object.entries(respuestas)) {
    if (!UNIDAD.has(clave)) continue;
    const t = tarjetas[clave] || { v: 0, f: 0 };
    tarjetas[clave] = { ...t, v: t.v + 1, f: t.f + (sabia ? 0 : 1), ultima: ahora };
    const r = nucleo[clave];
    if (!sabia && empezada(r) && r.proxima > ahora + DIA) nucleo[clave] = { ...r, proxima: ahora + DIA };
  }
  for (const [clave, { antes, primeros }] of Object.entries(datos)) if (tarjetas[clave] && primeros) tarjetas[clave] = { ...tarjetas[clave], ...trasRonda(antes, primeros, ahora) };
  return { ...state, tarjetas, nucleo };
}
