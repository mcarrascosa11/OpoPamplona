/* ------------------------------------------------------------------
   REPASO POR ARTÍCULOS DEL NÚCLEO
   La unidad de repaso es el artículo (src/data/nucleo.js), no la
   pregunta: cada vez que vuelve, sale con otra de sus preguntas.
   Registro de cada unidad en state.nucleo[clave]:
     a       → aciertos seguidos en días distintos (0, 1, 2, 3…);
     media   → el último acierto fue con duda: hace falta otro para subir;
     proxima → cuándo vuelve;
     ultima  → último intento;  v, f → veces que ha salido y fallos.
   Un acierto seguro cuando toca sube un paso y vuelve a los 3, 7, 14 y
   30 días. Con duda no sube: vuelve antes y sube si se acierta otra vez.
   Un fallo, un blanco o un acierto a ciegas vuelve al día siguiente.
   Con 3 pasos (y sin fallos pendientes en sus preguntas) queda superada,
   y sigue saliendo de vez en cuando para que no se olvide.
   ------------------------------------------------------------------ */
import { NUCLEO } from "../data/nucleo.js";
import { ultimaVezDato } from "./dato.js";

const DIA = 86_400_000;
const MARGEN = 12 * 3_600_000; // un acierto unas horas antes de su fecha también cuenta
const PASOS = [1, 3, 7, 14, 30];
const CON_DUDA = [2, 3, 7, 14, 30];
export const PARA_SUPERAR = 3;
const paso = (tabla, a) => tabla[Math.min(a, tabla.length - 1)];

export { NUCLEO };
export const UNIDAD = new Map(NUCLEO.map((u) => [u.clave, u]));
const DE_PREGUNTA = new Map(NUCLEO.flatMap((u) => u.preguntas.map((id) => [id, u.clave])));
// Unidad de una pregunta (una variante es de la unidad de su original); null si no es del núcleo.
export const unidadDe = (q) => (q && (DE_PREGUNTA.get(q.variante_de) || DE_PREGUNTA.get(q.id))) || null;

export const superada = (reg) => (reg?.a || 0) >= PARA_SUPERAR;
export const empezada = (reg) => !!reg && !!reg.ultima;

// resultado: "ok" | "duda" | "fallo". pendientes: la unidad tiene preguntas falladas sin resolver.
export function siguientePaso(reg, resultado, ahora = Date.now(), pendientes = false) {
  const r = { a: 0, media: false, proxima: 0, v: 0, f: 0, ...(reg || {}) };
  const base = { ...r, ultima: ahora, v: r.v + 1 };
  if (resultado === "fallo") return { ...base, f: r.f + 1, a: r.a >= PARA_SUPERAR ? 1 : 0, media: false, proxima: ahora + DIA };
  if (empezada(reg) && ahora < r.proxima - MARGEN) return base; // aún no tocaba: no sube
  if (resultado === "duda" && !r.media) return { ...base, media: true, proxima: ahora + paso(CON_DUDA, r.a) * DIA };
  if (r.a + 1 >= PARA_SUPERAR && pendientes) return { ...base, a: PARA_SUPERAR - 1, media: false, proxima: ahora + 3 * DIA };
  return { ...base, a: r.a + 1, media: false, proxima: ahora + paso(PASOS, r.a + 1) * DIA };
}

// Anota una tanda: [{ q, resultado }]. Si un artículo sale varias veces, cuenta el peor resultado.
export function anotarNucleo(nucleo = {}, respuestas, falladas = [], ahora = Date.now()) {
  const orden = { fallo: 2, duda: 1, ok: 0 };
  const peor = new Map();
  for (const { q, resultado } of respuestas) {
    const clave = unidadDe(q); if (!clave) continue;
    if (!peor.has(clave) || orden[resultado] > orden[peor.get(clave)]) peor.set(clave, resultado);
  }
  const mal = new Set(falladas); const next = { ...nucleo };
  for (const [clave, resultado] of peor) next[clave] = siguientePaso(nucleo[clave], resultado, ahora, UNIDAD.get(clave).preguntas.some((id) => mal.has(id)));
  return next;
}

const finDelDia = (ahora) => { const d = new Date(ahora); d.setHours(23, 59, 59, 999); return d.getTime(); };

// Lo que ya se sabe de una unidad sin empezar, por sus preguntas contestadas antes (0 a 1).
export const sabidoAntes = (u, historial = {}) => {
  let v = 0, a = 0;
  for (const id of u.preguntas) { const h = historial[id]; if (h) { v += h.vistas || 0; a += h.aciertos || 0; } }
  return (a + 1) / (v + 2);
};

/* Reparto de una sesión de n preguntas:
     1. los artículos fallados en el último intento (salen al principio);
     2. los demás que tocan hoy, antes los que más caen y más esperan;
     3. artículos nuevos: unos 7 de cada 30 (20 mientras haya poco repaso),
        primero los del bloque del día y los que más puntos quitan. Si se
        acumula repaso, 6 (con 3 la sesión se hacía repetitiva y, simulando
        hasta el examen, no se llegaba sabiendo más).
   En la fase final (finalDesde: cuándo empezó) toca todo lo que no ha
   salido desde entonces, primero lo que más cae, y no entra nada nuevo
   mientras quede repaso.
   Lo que falte para llegar a n lo completa la app con el resto del banco. */
export function planNucleo({ nucleo = {}, historial = {}, temas = [], n = 30, ahora = Date.now(), finalDesde = null }) {
  const limite = finDelDia(ahora);
  const toca = (r) => empezada(r) && (r.proxima <= limite || (finalDesde && r.ultima < finalDesde));
  const urgencia = (u) => (u.valor + 0.15) * (1 + Math.max(0, (ahora - nucleo[u.clave].proxima) / DIA) / 3);
  const tocan = NUCLEO.filter((u) => toca(nucleo[u.clave])).sort((x, y) => urgencia(y) - urgencia(x));
  const esFallo = (u) => nucleo[u.clave].a === 0 && !nucleo[u.clave].media;
  const fallos = tocan.filter(esFallo), resto = tocan.filter((u) => !esFallo(u));
  const interes = (u) => u.valor * (1.1 - sabidoAntes(u, historial));
  const sinEmpezar = NUCLEO.filter((u) => !empezada(nucleo[u.clave])).sort((x, y) => (temas.includes(y.tema) - temas.includes(x.tema)) || interes(y) - interes(x));
  const cupo = Math.round((n * (tocan.length < n / 3 ? 20 : 7)) / 30), minimo = finalDesde ? 0 : Math.round(n / 5);
  const nNuevos = Math.min(sinEmpezar.length, Math.max(minimo, Math.min(cupo, n - tocan.length)));
  const hueco = n - nNuevos;
  // Como mucho dos tercios del hueco para los fallos, para que también avance lo que va bien.
  const nFallos = Math.min(fallos.length, Math.max(hueco - resto.length, Math.round((hueco * 2) / 3)));
  return { fallos: fallos.slice(0, nFallos), repaso: resto.slice(0, hueco - nFallos), nuevos: sinEmpezar.slice(0, nNuevos), tocan: tocan.length, sinEmpezar: sinEmpezar.length };
}

// Pregunta con la que sale una unidad: antes una fallada sin resolver, después una no vista (primero las de
// un dato que aún no ha salido, y mejor si es de examen real) y si no, la que hace más tiempo que no sale.
export function preguntaDeUnidad(u, { porId, falladas = [], historial = {}, usadas = new Set() }) {
  const mal = new Set(falladas);
  const puntos = (q) => {
    const h = historial[q.id];
    if (mal.has(q.id)) return -1e15;
    if (!h?.vistas) return (ultimaVezDato(q.id, historial) ? -1e13 : -1e14) - (q.real ? 1 : 0);
    return h.ultima || 0;
  };
  return u.preguntas.map((id) => porId.get(id)).filter((q) => q && q.estado !== "retirada" && !usadas.has(q.id))
    .map((q) => ({ q, p: puntos(q) + Math.random() * 0.5 })).sort((x, y) => x.p - y.p)[0]?.q || null;
}

export function resumenNucleo(nucleo = {}) {
  const r = { total: NUCLEO.length, superadas: 0, enMarcha: 0, sinEmpezar: 0 };
  for (const u of NUCLEO) { const reg = nucleo[u.clave]; if (!empezada(reg)) r.sinEmpezar++; else if (superada(reg)) r.superadas++; else r.enMarcha++; }
  return r;
}
