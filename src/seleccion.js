// Qué preguntas salen en cada tipo de tanda: sesión de hoy, refuerzo y simulacro Pamplona.
import { REPARTO_PAMPLONA } from "./data/reparto.js";
import { preguntasVencidas } from "./lib/repaso.js";
import { preguntaDeUnidad } from "./lib/nucleo.js";
import { VARIANTES, ACTIVA_POR_ID, FUERA_NUCLEO, TODAS_ACTIVAS, NUM_REFUERZO, shuffle, intercalar, seleccionarAdaptativas } from "./base.jsx";

// Sesión de hoy: sale del plan de artículos del núcleo (src/lib/nucleo.js). Primero, los que se fallaron la
// última vez; después, mezclados, los de repaso y los nuevos. Lo que falte se completa con preguntas de
// fuera del núcleo: antes los fallos pendientes del bloque del día y luego las demás del bloque.
const vistasDe = (state, x) => Number(state.preguntas?.[x.id]?.vistas) || 0;
// Entre la original y sus variantes, la que menos veces ha salido (a igualdad, una variante).
const elegirVersion = (state) => (q) => {
  const vs = VARIANTES.get(q.id);
  return vs && vs.length ? [...vs, q].reduce((m, x) => (vistasDe(state, x) < vistasDe(state, m) ? x : m)) : q;
};
export const seleccionHoy = (state, plan, bloque, n) => {
  const version = elegirVersion(state);
  const usadas = new Set();
  const pendientes = new Set(state.falladas || []);
  const deUnidades = (unidades) => unidades.map((u) => {
    const q = preguntaDeUnidad(u, { porId: ACTIVA_POR_ID, falladas: state.falladas, historial: state.preguntas, usadas });
    if (!q) return null;
    usadas.add(q.id);
    const v = version(q);
    // Si ya se ha visto y no es un fallo pendiente, sale antes cualquier variante del artículo sin ver.
    if (pendientes.has(q.id) || !vistasDe(state, v)) return v;
    return shuffle(u.preguntas.flatMap((id) => VARIANTES.get(id) || []).filter((x) => !vistasDe(state, x)))[0] || v;
  }).filter(Boolean);
  const fallos = deUnidades(plan.fallos), resto = deUnidades([...plan.repaso, ...plan.nuevos]);
  const faltan = n - fallos.length - resto.length;
  if (faltan > 0) {
    const delBloque = FUERA_NUCLEO.filter((q) => bloque.temas.includes(q.tema));
    const vencidas = preguntasVencidas(delBloque, state.preguntas, state.falladas, Date.now(), (t) => REPARTO_PAMPLONA[t]).slice(0, faltan);
    const ya = new Set(vencidas.map((q) => q.id));
    resto.push(...vencidas.map(version), ...seleccionarAdaptativas(delBloque.filter((q) => !ya.has(q.id)), state.preguntas, state.falladas, faltan - vencidas.length, (t) => REPARTO_PAMPLONA[t]));
  }
  return [...shuffle(fallos), ...intercalar(resto)];
};

// Refuerzo: 15 preguntas de los temas que más puntos quitan (temasRefuerzo). Cada tema tiene un cupo
// proporcional a lo que quita (mínimo 2); hasta la mitad del cupo son fallos pendientes de ese tema y el
// resto se elige como en las demás tandas (lo no visto y lo fallado antes). De cada fallo sale la versión
// que menos has visto (la original o una variante).
export const seleccionRefuerzo = (state, refuerzo) => {
  const total = refuerzo.reduce((sum, r) => sum + r.pierdes, 0) || 1;
  const base = refuerzo.map((r) => ({ tema: r.tema, x: (NUM_REFUERZO * r.pierdes) / total }));
  const cupos = Object.fromEntries(base.map((b) => [b.tema, Math.max(2, Math.floor(b.x))]));
  let resto = NUM_REFUERZO - Object.values(cupos).reduce((sum, n) => sum + n, 0);
  for (const b of [...base].sort((u, v) => (v.x % 1) - (u.x % 1))) { if (resto <= 0) break; cupos[b.tema] += 1; resto -= 1; }
  while (resto < 0) { const t = Object.keys(cupos).sort((u, v) => cupos[v] - cupos[u])[0]; cupos[t] -= 1; resto += 1; }
  const fallados = new Set(state.falladas || []);
  const elegidas = [];
  for (const { tema } of base) {
    const candidatas = TODAS_ACTIVAS.filter((q) => q.tema === tema && !q.variante_de);
    const deFallos = shuffle(candidatas.filter((q) => fallados.has(q.id))).slice(0, Math.ceil(cupos[tema] / 2));
    const usados = new Set(deFallos.map((q) => q.id));
    const otras = seleccionarAdaptativas(candidatas.filter((q) => !usados.has(q.id)), state.preguntas, state.falladas, cupos[tema] - deFallos.length);
    elegidas.push(...deFallos, ...otras);
  }
  return intercalar(elegidas.map((q) => (fallados.has(q.id) ? elegirVersion(state)(q) : q)));
};

// Simulacro Pamplona: 100 preguntas con el reparto estimado por tema. Para medir el nivel
// sin inflarlo, se eligen primero las que no has visto y después las que hace más que no salen; van mezcladas.
export const seleccionPamplona = (state) => {
  const historial = state.preguntas || {};
  const elegir = (lista, n) => shuffle(lista)
    .map((q) => ({ q, vista: (historial[q.id]?.vistas || 0) > 0 ? historial[q.id].ultima || 1 : 0 }))
    .sort((x, y) => x.vista - y.vista)
    .slice(0, n)
    .map((x) => x.q);
  const elegidas = [];
  for (const [t, n] of Object.entries(REPARTO_PAMPLONA)) {
    if (!n) continue;
    elegidas.push(...elegir(TODAS_ACTIVAS.filter((q) => q.tema === t && !q.variante_de), n));
  }
  if (elegidas.length < 100) {
    const usados = new Set(elegidas.map((q) => q.id));
    elegidas.push(...elegir(TODAS_ACTIVAS.filter((q) => !usados.has(q.id) && !q.variante_de && (REPARTO_PAMPLONA[q.tema] || 0) > 0), 100 - elegidas.length));
  }
  return intercalar(elegidas);
};
