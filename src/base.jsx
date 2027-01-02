// Lo que comparten todas las pantallas: banco activo, estado, colores, piezas de interfaz y utilidades.
import React from "react";
import { PREGUNTAS } from "./data/preguntas.js";
import { REALES, EXAMENES_REALES } from "./data/reales.js";
import { RESUMENES } from "./data/resumenes.js";
import { REPASOS } from "./data/repasos.js";
import { REPARTO_PAMPLONA, BLOQUES_SEMANA } from "./data/reparto.js";
import { unidadDe } from "./lib/nucleo.js";
import { rendimientoTema } from "./lib/acierto.js";
import { datoDe } from "./lib/dato.js";
import { fechaDeIso, planDelDia } from "./lib/plan.js";

// El historial conserva todas las preguntas contestadas. El banco de estudio,
// en cambio, excluye las retiradas tras una auditoría editorial.
export const esPreguntaActiva = (pregunta) => pregunta.estado !== "retirada";
// Preguntas repetidas: la misma pregunta copiada en el banco desde un examen real, o repetida
// por el tribunal en dos exámenes. En las sesiones y simulacros cuenta una sola vez: se queda la
// real (la del examen más reciente de Navarra, por el orden de reales.js) y, si no hay real, la
// primera del banco. En «Examen real completo» siguen saliendo todas.
// Clave: el enunciado normalizado; si es corto (genérico), también las opciones.
const normTxt = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[^a-z0-9]+/g, " ").trim();
const claveDup = (q) => { const e = normTxt(q.q); return e.length > 60 ? e : `${e}|${(q.o || []).map(normTxt).sort().join("|")}`; };
const ALIAS_DUPLICADAS = new Map(); // id quitado → id que se queda
const PRIMERA_POR_CLAVE = new Map();
const quitarDuplicadas = (lista) => lista.filter((q) => {
  const k = claveDup(q);
  const queda = PRIMERA_POR_CLAVE.get(k);
  if (queda) { ALIAS_DUPLICADAS.set(q.id, queda); return false; }
  PRIMERA_POR_CLAVE.set(k, q.id);
  return true;
});
// Preguntas literales de exámenes reales (src/data/reales.js), con la respuesta oficial.
export const REALES_ACTIVAS = quitarDuplicadas(REALES.filter(esPreguntaActiva));
export const PREGUNTAS_ACTIVAS = quitarDuplicadas(PREGUNTAS.filter(esPreguntaActiva));
export const TODAS_ACTIVAS = [...PREGUNTAS_ACTIVAS, ...REALES_ACTIVAS];
// Repaso espaciado: solo entran los temas que tienen alguna pregunta en el reparto estimado de
// Pamplona. Los fallos de los demás siguen saliendo en las sesiones de su bloque y en «Repasar mis fallos» (en «Más modos»).
const entraEnRepaso = (tema) => (REPARTO_PAMPLONA[tema] || 0) > 0;
// Variantes de fallos: preguntas nuevas sobre el mismo artículo que una pregunta fallada (campo
// variante_de con el id de la original). No entran solas en el repaso ni en el simulacro: cuando a la
// original le toca repaso sale, en su lugar, la versión que menos has visto, y el resultado cuenta para
// la original. Así el repaso obliga a saber la regla y no a recordar la pregunta.
export const VARIANTES = new Map();
for (const q of TODAS_ACTIVAS) {
  if (!q.variante_de) continue;
  if (!VARIANTES.has(q.variante_de)) VARIANTES.set(q.variante_de, []);
  VARIANTES.get(q.variante_de).push(q);
}
const ACTIVAS_REPASO = TODAS_ACTIVAS.filter((q) => entraEnRepaso(q.tema) && !q.variante_de);
// El repaso de cada día va por artículos del núcleo (src/lib/nucleo.js); el resto del banco solo completa
// la sesión cuando sobra sitio.
export const ACTIVA_POR_ID = new Map(TODAS_ACTIVAS.map((q) => [q.id, q]));
export const FUERA_NUCLEO = ACTIVAS_REPASO.filter((q) => !unidadDe(q));
// Las preguntas ya vistas salen con las opciones barajadas, para que no sirva acordarse de la posición.
// No se barajan las que tienen opciones que dependen del orden («Todas…», «Ninguna…», «a) y c)…»).
export const DEPENDE_ORDEN = /anteriores|todas (las|ellas|son)|ninguna (de|es)|ambas|las dos|[a-d]\)\s*(y|e|o)\s*[a-d]\)/i;
// Todas las preguntas, también retiradas y repetidas, para ver tandas antiguas.
export const PREGUNTA_POR_ID = new Map([...PREGUNTAS, ...REALES].map((q) => [q.id, q]));
// Acierto de un tema: el de tus últimas respuestas y, si aún hay pocas, el total.
export const rendimiento = (state, tema) => rendimientoTema(state, tema, PREGUNTA_POR_ID);
export const pctTema = (r) => `${Math.round(r.pct * 100)} %`;
export const realesDeExamen = (codigo) =>
  ((EXAMENES_REALES.find((e) => e.codigo === codigo) || {}).preguntas || []).filter(esPreguntaActiva);

/* ---------- TOKENS (tablero de delineación) ---------- */
// Los valores son variables CSS: cambian solas con el atributo data-theme del <div id="app-wrap">.
export const C = {
  paper: "var(--c-paper)", card: "var(--c-card)", ink: "var(--c-ink)", ink2: "var(--c-ink2)", hair: "var(--c-hair)", hairA: "var(--c-hair-a)",
  red: "var(--c-red)", redSoft: "var(--c-redsoft)", ok: "var(--c-ok)", okSoft: "var(--c-oksoft)", slate: "var(--c-slate)", amber: "var(--c-amber)",
};
export const INK_FIJA = "#1C1B19"; // texto sobre subrayados: siempre oscuro, el fondo pastel no cambia con el tema
export const MONO = "ui-monospace, 'SF Mono', 'Cascadia Mono', 'Roboto Mono', Menlo, Consolas, monospace";
export const SANS = "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

export const defaultState = () => ({ temas: {}, falladas: [], supuestos: {}, sesiones: [], leidos: {}, preguntas: {}, notasResumen: {}, confianza: {}, nucleo: {}, tarjetas: {} });
// Compatibilidad con estados guardados antes de introducir preguntas, notasResumen, confianza, nucleo o tarjetas.
export const normalizarEstado = (s) => {
  const base = s || defaultState();
  return migrarDuplicadas({
    ...base,
    temas: base.temas || {},
    falladas: base.falladas || [],
    sesiones: base.sesiones || [],
    preguntas: base.preguntas || {},
    notasResumen: base.notasResumen || {},
    confianza: base.confianza || {},
    nucleo: base.nucleo || {},
    tarjetas: base.tarjetas || {},
  });
};
// El repaso de una pregunta repetida que se ha quitado pasa a su gemela, si esta aún no tiene historial.
const migrarDuplicadas = (est) => {
  let preguntas = est.preguntas, falladas = est.falladas, cambio = false;
  for (const [de, a] of ALIAS_DUPLICADAS) {
    if (preguntas[de] && !preguntas[a]) {
      if (preguntas === est.preguntas) preguntas = { ...preguntas };
      preguntas[a] = { ...preguntas[de] }; cambio = true;
    }
    if (falladas.includes(de) && !falladas.includes(a)) { falladas = [...falladas, a]; cambio = true; }
  }
  return cambio ? { ...est, preguntas, falladas } : est;
};
// Orden del temario (G1–G13 y después E1–E59), como van las preguntas en el examen.
const ordenTema = (t) => (t[0] === "G" ? 0 : 100) + (parseInt(t.slice(1), 10) || 0);
// Netas con el criterio del examen: cada fallo resta 1/3.
export const netasDe = (s) => (s.aciertos || 0) - (s.fallos || 0) / 3;
export const fmtNum = (x, d = 1) => x.toFixed(d).replace(".", ",");
export const TITULO_SIMULACRO_PAMPLONA = "Simulacro Pamplona";
export const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Mezcla la tanda repartiendo las preguntas de cada bloque de la semana a lo largo de toda ella,
// para que no salgan muchas seguidas de lo mismo (por ejemplo, veinte de suelo al principio).
const BLOQUE_DE_TEMA = new Map(BLOQUES_SEMANA.flatMap((b) => b.temas.map((t) => [t, b.dia])));
export const intercalar = (lista) => {
  const grupos = new Map();
  for (const q of shuffle(lista)) {
    const k = BLOQUE_DE_TEMA.get(q.tema) ?? q.tema;
    if (!grupos.has(k)) grupos.set(k, []);
    grupos.get(k).push(q);
  }
  const conClave = [];
  for (const g of grupos.values()) g.forEach((q, i) => conClave.push({ q, k: (i + 0.15 + Math.random() * 0.7) / g.length }));
  return conClave.sort((a, b) => a.k - b.k).map((x) => x.q);
};
// Las opciones se muestran siempre en su orden original, como en el examen: así cuadran las letras
// que citan las explicaciones y las opciones «Todas son correctas», «Ninguna…» o «b) y c)».
// Algunos exámenes reales tienen tres opciones en vez de cuatro: se muestran las que haya.
export const ordenOpciones = (q) => (q && Array.isArray(q.o) ? q.o.map((_, i) => i) : [0, 1, 2, 3]);

// No modifica el historial: solamente decide qué preguntas merecen volver a
// aparecer hoy. La prioridad combina el fallo aún pendiente, el rendimiento
// histórico y el tiempo transcurrido desde la última vez que se vio.
// Plan de cada día de lunes a viernes: 1) repaso de 15 minutos de un tema, 2) test (sesión de hoy), que
// empieza por lo que se falló los días anteriores, y 3) tarjetas de lo que ha quedado flojo en el test.
// Lo hecho se guarda en state.diario[fecha] = { resumen: tema leído, tarjetas: true }.
// El tema del repaso sale de los temas del bloque con «Repaso de 15 minutos» (src/data/repasos.js) o, si no
// hay ninguno, de los dos que más puntos quitan entre los que tienen resumen. Se elige el de mayor
// puntos que quita (peso × % de fallo) × días desde que se leyó por última vez (sin leer nunca, primero):
// así cada tema vuelve con una frecuencia proporcional a lo que cuesta. Una vez abierto, queda fijo ese día.
export const recortarDiario = (diario) => Object.fromEntries(Object.entries(diario).sort(([x], [y]) => (x < y ? -1 : 1)).slice(-40));
export const temaResumenDelDia = (bloque, state, hoyIso) => {
  if (!bloque) return null;
  const fijado = state.diario?.[hoyIso]?.resumen;
  if (fijado) return fijado;
  const conPeso = bloque.temas.filter((t) => (REPARTO_PAMPLONA[t] || 0) > 0);
  const conRepaso = conPeso.filter((t) => REPASOS[t]);
  const candidatos = (conRepaso.length ? conRepaso : conPeso.filter((t) => RESUMENES[t]))
    .map((t) => {
      const { v: vistas, pct } = rendimiento(state, t);
      const acierto = vistas >= 10 ? pct : 0.5;
      return { t, acierto, vistas, peso: REPARTO_PAMPLONA[t], pierdes: REPARTO_PAMPLONA[t] * (1 - acierto) };
    })
    .sort((x, y) => y.pierdes - x.pierdes)
    .slice(0, conRepaso.length ? undefined : 2);
  if (!candidatos.length) return null;
  const ultimaVez = (t) => Object.entries(state.diario || {}).filter(([, d]) => d.resumen === t).map(([iso]) => iso).sort().pop() || "";
  const dias = (t) => { const u = ultimaVez(t); return u ? Math.max(1, (fechaDeIso(hoyIso) - fechaDeIso(u)) / 86_400_000) : 1000; };
  return [...candidatos].sort((x, y) => y.pierdes * dias(y.t) - x.pierdes * dias(x.t) || y.pierdes - x.pierdes)[0].t;
};
// Tema del repaso (paso 1) de cualquier día del plan, también de un día atrasado; null si ese día no es de bloque.
export const temaRepasoDePlan = (iso, state) => {
  if (!iso) return null;
  const item = planDelDia(fechaDeIso(iso));
  return item.tipo === "bloque" ? temaResumenDelDia(item.bloque, state, iso) : null;
};
// Abre el repaso de ese día y lo deja marcado como leído en state.diario[iso].
export const leerRepasoDePlan = (iso, tema, state, persist, abrirResumen) => {
  const d = (state.diario || {})[iso] || {};
  if (!d.resumen) persist({ ...state, diario: recortarDiario({ ...(state.diario || {}), [iso]: { ...d, resumen: tema } }) });
  abrirResumen(tema);
};
// Refuerzo: los temas que más preguntas te cuestan en el examen estimado de Pamplona, es decir,
// lo que pesa cada tema en el reparto por lo que fallas en él (con menos de 10 contestadas se toma un 50 %).
export const temasRefuerzo = (state, n = 5) => Object.entries(REPARTO_PAMPLONA)
  .filter(([, peso]) => peso > 0)
  .map(([tema, peso]) => {
    const { v: vistas, pct } = rendimiento(state, tema);
    const acierto = vistas >= 10 ? pct : 0.5;
    return { tema, peso, acierto, vistas, pierdes: peso * (1 - acierto) };
  })
  .sort((a, b) => b.pierdes - a.pierdes)
  .slice(0, n);
export const NUM_REFUERZO = 15;
export const seleccionarAdaptativas = (preguntas, historial, falladas, cantidad, pesoTema = null) => {
  const ahora = Date.now();
  const pendientes = new Set(falladas || []);
  const ponderadas = preguntas.map((q) => {
    const h = historial?.[q.id] || {};
    const vistas = Number(h.vistas) || 0;
    const fallos = h.fallos || 0;
    const aciertos = h.aciertos || 0;
    const ultima = Number(h.ultima) || 0;
    const diasDesdeUltima = ultima > 0 ? Math.max(0, (ahora - ultima) / 86_400_000) : null;

    let peso = 1;
    // Un fallo que aún no se ha resuelto debe salir primero, pero no se repite
    // obligatoriamente: la selección conserva variedad dentro de la tanda.
    if (pendientes.has(q.id)) peso += 16;
    // El histórico importa incluso si la última respuesta fue correcta.
    if (vistas > 0) peso += Math.min(8, (fallos / vistas) * 8 + fallos * 0.7);
    // Una pregunta inédita ayuda a no convertir el repaso en un bucle de
    // errores; una ya vista hace tiempo vuelve a ganar prioridad poco a poco.
    if (!vistas) peso += 3;
    else if (diasDesdeUltima !== null) {
      peso += Math.min(3.5, diasDesdeUltima * 0.25);
      if (diasDesdeUltima < 1 && !pendientes.has(q.id)) peso -= 3;
    }
    // Muchos aciertos no expulsan una pregunta: solo evitan que desplace a
    // una laguna real por el mero hecho de haber aparecido muchas veces.
    peso -= Math.min(0.8, aciertos * 0.08);
    // Opcional: más peso para los temas que más caen en el examen.
    if (pesoTema) peso *= pesoTema(q.tema);

    return { q, peso: Math.max(0.2, peso) };
  });

  const resultado = [];
  const disponibles = [...ponderadas];

  while (resultado.length < cantidad && disponibles.length) {
    const total = disponibles.reduce((s, x) => s + x.peso, 0);
    let r = Math.random() * total;

    let elegido = disponibles[disponibles.length - 1];

    for (const item of disponibles) {
      r -= item.peso;
      if (r <= 0) {
        elegido = item;
        break;
      }
    }

    resultado.push(elegido.q);
    // Fuera también las que piden el mismo dato con otras palabras.
    const dato = datoDe(elegido.q.id);
    for (let i = disponibles.length - 1; i >= 0; i--) if (datoDe(disponibles[i].q.id) === dato) disponibles.splice(i, 1);
  }

  return resultado;
};

export const fmtTime = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

/* ---------- TEST ---------- */
// Tanda en curso: se guarda en este navegador mientras se hace, para poder seguirla
// si se cierra la pestaña o se recarga la app. Se borra al terminarla o al descartarla.
export const CLAVE_TANDA = "opo-tanda-en-curso";
export const leerTanda = () => {
  try { const x = JSON.parse(localStorage.getItem(CLAVE_TANDA) || "null"); return x && Array.isArray(x.ids) && x.ids.length ? x : null; } catch { return null; }
};
export const borrarTanda = () => { try { localStorage.removeItem(CLAVE_TANDA); } catch {} };
export const contestadasTanda = (x) => (x.examen ? (x.answers || []).filter((a) => a !== null && a !== undefined).length : (x.hechas || []).filter(Boolean).length);

/* ---------- UI ---------- */
export function Ficha({ codigo, titulo, children }) {
  return (
    <section style={{ border: `1px solid ${C.hair}`, background: C.card, borderRadius: 6, marginBottom: 14, overflow: "hidden" }}>
      <div style={{ borderBottom: `1px solid ${C.hair}`, padding: "8px 16px", background: "rgba(0,0,0,0.015)" }}>
        <span style={{ fontFamily: MONO, fontSize: 10.5, letterSpacing: 1.5, color: C.red, fontWeight: 700 }}>{codigo}</span>
      </div>
      <div style={{ padding: 18 }}>
        <h2 style={{ fontFamily: SANS, fontSize: 19, fontWeight: 800, margin: "0 0 10px", color: C.ink, letterSpacing: -0.3 }}>{titulo}</h2>
        {children}
      </div>
    </section>
  );
}
export const Stat = ({ n, label, accent }) => (
  <div style={{ border: `1px solid ${C.hair}`, background: C.card, borderRadius: 6, padding: "12px 14px" }}>
    <div style={{ fontFamily: MONO, fontSize: 26, fontWeight: 700, color: accent || C.ink, lineHeight: 1 }}>{n}</div>
    <div style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 0.5, color: C.ink2, marginTop: 6, textTransform: "uppercase" }}>{label}</div>
  </div>
);
export const Chip = ({ on, onClick, disabled, children }) => (
  <button onClick={onClick} disabled={disabled} className="opt" style={{ fontFamily: MONO, fontSize: 12.5, padding: "7px 13px", borderRadius: 20, cursor: disabled ? "not-allowed" : "pointer", border: `1.5px solid ${on ? C.ink : C.hair}`, background: on ? C.ink : "transparent", color: on ? C.paper : (disabled ? C.hair : C.ink2), fontWeight: on ? 700 : 500 }}>{children}</button>
);
export const Label = ({ children, style }) => (<div style={{ fontFamily: MONO, fontSize: 10.5, letterSpacing: 1, color: C.ink2, marginBottom: 7, textTransform: "uppercase", ...style }}>{children}</div>);

export const wrap = { minHeight: "100vh", background: C.paper, color: C.ink, fontFamily: SANS, backgroundImage: `linear-gradient(${C.hairA} 1px, transparent 1px), linear-gradient(90deg, ${C.hairA} 1px, transparent 1px)`, backgroundSize: "28px 28px" };
export const p = { fontFamily: SANS, fontSize: 14.5, lineHeight: 1.6, color: C.ink, margin: "0 0 10px" };
export const pSmall = { fontFamily: SANS, fontSize: 12.5, lineHeight: 1.55, color: C.ink2, margin: "0 0 6px" };
export const ctaPrimary = { fontFamily: MONO, fontSize: 13, fontWeight: 700, padding: "11px 20px", background: C.red, color: "#fff", border: "none", borderRadius: 4, cursor: "pointer", letterSpacing: 0.3 };
export const ctaGhost = { fontFamily: MONO, fontSize: 13, fontWeight: 600, padding: "10px 18px", background: "transparent", color: C.ink, border: `1.5px solid ${C.ink}`, borderRadius: 4, cursor: "pointer" };
export const selectStyle = { fontFamily: MONO, fontSize: 13, padding: "7px 10px", border: `1.5px solid ${C.hair}`, borderRadius: 4, background: C.card, color: C.ink, cursor: "pointer" };
export const baseCSS = `
:root, [data-theme="light"] {
  --c-paper: #EDEAE3; --c-card: #F7F5F0; --c-ink: #1C1B19; --c-ink2: #54514B; --c-hair: #C9C4B8; --c-hair-a: rgba(201,196,184,0.25);
  --c-red: #B0182B; --c-redsoft: #F1DADA; --c-ok: #2F6B3C; --c-oksoft: #DDE9DD; --c-slate: #3B4A5A; --c-amber: #9A6B17;
}
[data-theme="dark"] {
  --c-paper: #18181B; --c-card: #232326; --c-ink: #E8E6E1; --c-ink2: #A8A399; --c-hair: #3F3F46; --c-hair-a: rgba(63,63,70,0.4);
  --c-red: #E5484D; --c-redsoft: #3B1E20; --c-ok: #4ADE80; --c-oksoft: #1C3324; --c-slate: #93C5FD; --c-amber: #FBBF24;
}
* { box-sizing: border-box; } html, body { margin: 0; padding: 0; background: var(--c-paper); } @media (hover: hover) { .navbtn:not([aria-current]):hover { color: ${C.ink} !important; } .opt:hover:not(:disabled) { border-color: ${C.ink} !important; } .cta:hover:not(:disabled) { opacity: 0.9; } } .cta:disabled { opacity: 0.4; cursor: not-allowed; } button:focus-visible, textarea:focus-visible, input:focus-visible { outline: 2px solid ${C.slate}; outline-offset: 2px; } @media (prefers-reduced-motion: reduce) { * { transition: none !important; } } .cabecera { position: sticky; top: 0; z-index: 5; } @media (max-width: 720px) { .cabecera { position: static; } .pantalla-test { min-height: 100vh; } .fila-opcion { flex-wrap: wrap; row-gap: 2px !important; } .etq-opcion { order: -1; flex-basis: 100%; align-self: flex-start !important; } .chip-atrasada { flex-basis: 100%; } }`;
