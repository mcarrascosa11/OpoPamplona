import React, { useState, useEffect, useRef, useMemo } from "react";
import { TEMAS_GENERAL, TEMAS_ESP, temaTitulo, temaNum, totalGeneral, totalEsp } from "../data/temas.js";
import { EXAMENES_REALES } from "../data/reales.js";
import { REPASOS } from "../data/repasos.js";
import { REPARTO_PAMPLONA, BLOQUES_SEMANA, bloqueDelDia, pesoBloque } from "../data/reparto.js";
import { siguienteRepaso, preguntasVencidas, NIVELES_SEGURIDAD, consejoSeguridad } from "../lib/repaso.js";
import { UNIDAD, unidadDe, superada, empezada, PARA_SUPERAR, anotarNucleo, preguntaDeUnidad } from "../lib/nucleo.js";
import { sesionesPendientes, isoLocal, fechaDeIso, planDelDia } from "../lib/plan.js";
import { esPreguntaActiva, REALES_ACTIVAS, PREGUNTAS_ACTIVAS, TODAS_ACTIVAS, VARIANTES, ACTIVA_POR_ID, FUERA_NUCLEO, DEPENDE_ORDEN, PREGUNTA_POR_ID, realesDeExamen, C, MONO, SANS, TITULO_SIMULACRO_PAMPLONA, shuffle, intercalar, ordenOpciones, temaRepasoDePlan, leerRepasoDePlan, temasRefuerzo, NUM_REFUERZO, seleccionarAdaptativas, fmtTime, CLAVE_TANDA, leerTanda, borrarTanda, contestadasTanda, Ficha, Stat, Chip, Label, p, pSmall, ctaPrimary, ctaGhost, selectStyle } from "../base.jsx";
import { planDeSesion, textoPlan } from "./Inicio.jsx";
import { RevisionTanda, Explicacion, ApuntarRegla } from "./Revision.jsx";

export function Test({ state, persist, preset, clearPreset, abrirResumen }) {
  const [fase, setFase] = useState("config");
  const [pool, setPool] = useState([]); const [idx, setIdx] = useState(0);
  const [sel, setSel] = useState(null); const [shown, setShown] = useState(false);
  const [answers, setAnswers] = useState([]); const [hechas, setHechas] = useState([]); const [confirmFin, setConfirmFin] = useState(false); const [filtroRev, setFiltroRev] = useState("todas");
  // Repetir los fallos al acabar: ronda inmediata hasta acertar cada uno una vez. No toca estadísticas.
  const [cola, setCola] = useState([]); const [selRep, setSelRep] = useState(null); const [shownRep, setShownRep] = useState(false);
  const [rondaRep, setRondaRep] = useState({ total: 0, intentos: 0 });
  // Por defecto, lo que toca según el plan: el sábado el simulacro Pamplona y el resto de días la sesión de hoy.
  // Lo que viene del calendario de Inicio manda; si no, lo del día: el sábado el simulacro y el resto la sesión de hoy.
  const esSabado = preset ? preset.modo === "pamplona" : new Date().getDay() === 6;
  const [modo, setModo] = useState(preset?.modo === "refuerzo" ? "refuerzo" : esSabado ? "pamplona" : "hoy"); const [num, setNum] = useState(10);
  const [masModos, setMasModos] = useState(false);
  const [bloqueSel, setBloqueSel] = useState(() => preset?.bloque || (bloqueDelDia() || BLOQUES_SEMANA[0]).dia);
  // Día del plan que cubre esta sesión: hoy si es lo que toca hoy, si no el día atrasado
  // que tenga ese mismo bloque (o simulacro). Sin día (null) es una tanda extra.
  const pendientesPlan = sesionesPendientes(state.sesiones, undefined, state.planSaltados || []);
  const hoyIso = isoLocal(new Date());
  const planPara = (tipo, dia) => {
    const hoyItem = planDelDia(new Date());
    if (hoyItem.tipo === tipo && (tipo !== "bloque" || hoyItem.bloque.dia === dia)) return hoyIso;
    const x = pendientesPlan.find((d) => d.item.tipo === tipo && (tipo !== "bloque" || d.item.bloque.dia === dia));
    return x ? x.iso : null;
  };
  const [planFecha, setPlanFecha] = useState(() => preset?.fecha || (esSabado ? planPara("simulacro") : planPara("bloque", preset?.bloque || (bloqueDelDia() || BLOQUES_SEMANA[0]).dia)));
  const [pendiente, setPendiente] = useState(() => leerTanda());
  useEffect(() => {
    if (preset?.continuar && pendiente) continuarTanda();
    if (preset?.repetirSesion) repetirDeSesion(preset.repetirSesion);
    if (preset) clearPreset();
  }, []);
  const nombrePlan = (iso) => fechaDeIso(iso).toLocaleDateString("es-ES", { weekday: "long", day: "numeric" });
  const elegirBloque = (dia) => { setBloqueSel(dia); setPlanFecha(planPara("bloque", dia)); };
  const [numHoy, setNumHoy] = useState(30);
  // Seguridad de cada respuesta (seguro / dudo / a ciegas), en paralelo a answers.
  const [conSeguridad, setConSeguridad] = useState(true);
  const [conf, setConf] = useState([]);
  // Origen de las preguntas: banco de estudio, exámenes reales o ambos.
  const [fuente, setFuente] = useState("banco");
  const [examenReal, setExamenReal] = useState(EXAMENES_REALES[0].codigo);
  const BANCO = fuente === "reales" ? REALES_ACTIVAS : fuente === "ambos" ? TODAS_ACTIVAS : PREGUNTAS_ACTIVAS;
  const tituloExamenReal = (EXAMENES_REALES.find((e) => e.codigo === examenReal) || {}).titulo || "Examen real";
  const temasLeidos = Object.keys(state.leidos || {}).filter(
  (codigo) => state.leidos[codigo]
);

const preguntasAprendido = BANCO.filter(
  (q) => temasLeidos.includes(q.tema)
);
  const [parteR, setParteR] = useState("E"); const [desde, setDesde] = useState(1); const [hasta, setHasta] = useState(5);
  const [temaUnico, setTemaUnico] = useState(1);
  const [alcanceFallos, setAlcanceFallos] = useState("recientes");
  const [examen, setExamen] = useState(esSabado); const [tiempoExamen, setTiempoExamen] = useState(esSabado ? 100 : 90);
  const bloque = BLOQUES_SEMANA.find((b) => b.dia === bloqueSel) || BLOQUES_SEMANA[0];
  const planHoy = useMemo(() => planDeSesion(state, bloque, numHoy), [state.nucleo, state.preguntas, bloque, numHoy]);
  const elegirModo = (m, fecha) => {
    setModo(m);
    if (m === "pamplona") { setExamen(true); setTiempoExamen(100); setConSeguridad(true); }
    if (m === "pamplona") setPlanFecha(fecha !== undefined ? fecha : planPara("simulacro"));
    if (m === "hoy") { setPlanFecha(fecha !== undefined ? fecha : planPara("bloque", bloqueSel)); setConSeguridad(true); }
    if (m === "refuerzo") { setExamen(false); setConSeguridad(true); }
  };
  const recuperar = (d) => {
    if (d.item.tipo === "simulacro") elegirModo("pamplona", d.iso);
    else { setBloqueSel(d.item.bloque.dia); elegirModo("hoy", d.iso); }
  };
  const marcarConf = (i, v) => setConf((prev) => { const n = [...prev]; n[i] = v; return n; });
  const [segRestantes, setSegRestantes] = useState(0);
  const temasDisp = [...new Set(BANCO.map((q) => q.tema))];

  // Cronómetro del modo examen. Con tiempoExamen = 0 («Sin tiempo») no hay reloj ni fin automático:
  // es para hacerlo a ratos (de viaje, por ejemplo); la tanda se guarda a cada respuesta.
  useEffect(() => {
    if (fase !== "run" || !examen || !tiempoExamen) return;
    const id = setInterval(() => setSegRestantes((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [fase, examen, tiempoExamen]);

  useEffect(() => {
    if (examen && tiempoExamen && fase === "run" && segRestantes === 0) finalizar();
  }, [segRestantes]);

  const enRango = (q) => {
    if (q.tema[0] !== parteR) return false;
    const n = temaNum(q.tema);
    const lo = Math.min(desde, hasta), hi = Math.max(desde, hasta);
    return n >= lo && n <= hi;
  };
  const disponiblesRango = BANCO.filter(enRango).length;
  const enTema = (q) => q.tema === `${parteR}${temaUnico}`;
  const disponiblesTema = BANCO.filter(enTema).length;

// Sesión de hoy: sale del plan de artículos del núcleo (src/lib/nucleo.js). Primero, los que se fallaron la
// última vez; después, mezclados, los de repaso y los nuevos. Lo que falte se completa con preguntas de
// fuera del núcleo: antes los fallos pendientes del bloque del día y luego las demás del bloque.
const vistasDe = (x) => Number(state.preguntas?.[x.id]?.vistas) || 0;
// Entre la original y sus variantes, la que menos veces ha salido (a igualdad, una variante).
const elegirVersion = (q) => {
  const vs = VARIANTES.get(q.id);
  return vs && vs.length ? [...vs, q].reduce((m, x) => (vistasDe(x) < vistasDe(m) ? x : m)) : q;
};
const seleccionHoy = () => {
  const usadas = new Set();
  const deUnidades = (unidades) => unidades.map((u) => {
    const q = preguntaDeUnidad(u, { porId: ACTIVA_POR_ID, falladas: state.falladas, historial: state.preguntas, usadas });
    if (q) usadas.add(q.id);
    return q && elegirVersion(q);
  }).filter(Boolean);
  const fallos = deUnidades(planHoy.fallos), resto = deUnidades([...planHoy.repaso, ...planHoy.nuevos]);
  const faltan = numHoy - fallos.length - resto.length;
  if (faltan > 0) {
    const delBloque = FUERA_NUCLEO.filter((q) => bloque.temas.includes(q.tema));
    const vencidas = preguntasVencidas(delBloque, state.preguntas, state.falladas, Date.now(), (t) => REPARTO_PAMPLONA[t]).slice(0, faltan);
    const ya = new Set(vencidas.map((q) => q.id));
    resto.push(...vencidas.map(elegirVersion), ...seleccionarAdaptativas(delBloque.filter((q) => !ya.has(q.id)), state.preguntas, state.falladas, faltan - vencidas.length, (t) => REPARTO_PAMPLONA[t]));
  }
  return [...shuffle(fallos), ...intercalar(resto)];
};

// Refuerzo: 15 preguntas de los temas que más puntos quitan (temasRefuerzo). Cada tema tiene un cupo
// proporcional a lo que quita (mínimo 2); hasta la mitad del cupo son fallos pendientes de ese tema y el
// resto se elige como en las demás tandas (lo no visto y lo fallado antes). De cada fallo sale la versión
// que menos has visto (la original o una variante).
const refuerzo = useMemo(() => temasRefuerzo(state), [state.temas, state.sesiones]);
const seleccionRefuerzo = () => {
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
  return intercalar(elegidas.map((q) => (fallados.has(q.id) ? elegirVersion(q) : q)));
};

// Simulacro Pamplona: 100 preguntas con el reparto estimado por tema. Para medir el nivel
// sin inflarlo, se eligen primero las que no has visto y después las que hace más que no salen; van mezcladas.
const seleccionPamplona = () => {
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

const iniciar = () => {
  let base = BANCO;
  const especial = modo === "hoy" ? seleccionHoy() : modo === "pamplona" ? seleccionPamplona() : modo === "refuerzo" ? seleccionRefuerzo() : null;

  if (modo === "falladas") {
    const ids = alcanceFallos === "recientes"
      ? state.falladas.slice(-100)
      : state.falladas;

    base = TODAS_ACTIVAS.filter((q) => ids.includes(q.id));

  } else if (modo === "rango") {
    base = BANCO.filter(enRango);

  } else if (modo === "tema") {
    base = BANCO.filter(enTema);

  } else if (modo === "aprendido") {
    base = preguntasAprendido;

  } else if (modo === "examenreal") {
    base = realesDeExamen(examenReal);
  }

  if (especial ? !especial.length : !base.length) return;

  const seleccionBase = especial ? especial :
    modo === "examenreal"
      ? base // el examen entero, en su orden original
      : modo === "aprendido"
      ? seleccionarAdaptativas(base, state.preguntas, state.falladas, num)
      : shuffle(base).slice(0, Math.min(num, base.length));

  const seleccion = seleccionBase.map((q) => ({
    ...q,
    _order: modo !== "examenreal" && (Number(state.preguntas?.[q.id]?.vistas) || 0) > 0 && !(q.o || []).some((x) => DEPENDE_ORDEN.test(x))
      ? shuffle(ordenOpciones(q))
      : ordenOpciones(q),
  }));
  
    setPool(seleccion);
    setIdx(0); setSel(null); setShown(false);
    setAnswers(new Array(seleccion.length).fill(null)); setHechas(new Array(seleccion.length).fill(false));
    setConf(new Array(seleccion.length).fill(null));
    setConfirmFin(false); setFiltroRev("todas");
    if (examen) setSegRestantes(tiempoExamen * 60);
    setPendiente(null);
    setFase("run");
  };

  // Desde Progreso: repetir los fallos (y blancos) de una sesión ya guardada, por su fecha.
  const repetirDeSesion = (fecha) => {
    const s = (state.sesiones || []).find((x) => x.fecha === fecha);
    if (!s || !s.detalle) return;
    const falladas = s.detalle
      .map((d) => ({ d, q: PREGUNTA_POR_ID.get(d.id) }))
      .filter(({ d, q }) => q && esPreguntaActiva(q) && d.r !== q.c)
      .map(({ q }) => ({ ...q, _order: ordenOpciones(q) }));
    if (!falladas.length) return;
    setModo("hoy"); setPlanFecha(s.plan || null); setPool([]);
    setCola(shuffle(falladas)); setSelRep(null); setShownRep(false); setRondaRep({ total: falladas.length, intentos: 0 }); setFase("repite");
  };
  // Retomar la tanda guardada, tal como estaba (respuestas, seguridad, pregunta y tiempo que quedaba).
  const continuarTanda = () => {
    const x = pendiente; if (!x) return;
    const qs = x.ids.map((id, i) => { const q = PREGUNTA_POR_ID.get(id); return q ? { ...q, _order: (x.orders && x.orders[i]) || ordenOpciones(q) } : null; });
    if (qs.some((q) => !q)) { borrarTanda(); setPendiente(null); return; }
    const n = qs.length;
    const ans = Array.from({ length: n }, (_, i) => (x.answers && x.answers[i] !== undefined ? x.answers[i] : null));
    const hech = Array.from({ length: n }, (_, i) => !!(x.hechas && x.hechas[i]));
    const cf = Array.from({ length: n }, (_, i) => (x.conf && x.conf[i]) || null);
    setModo(x.modo || "hoy"); if (x.bloqueSel) setBloqueSel(x.bloqueSel);
    setExamen(!!x.examen); setTiempoExamen(x.tiempoExamen ?? 90);
    setPlanFecha(x.planFecha ?? null); setConSeguridad(!!x.conSeguridad);
    if (x.examenReal) setExamenReal(x.examenReal);
    setPool(qs); setAnswers(ans); setHechas(hech); setConf(cf);
    const i = Math.max(0, Math.min(x.idx || 0, n - 1));
    setIdx(i); setSel(!x.examen && hech[i] ? ans[i] : null); setShown(!x.examen && hech[i]);
    setConfirmFin(false); setFiltroRev("todas");
    if (x.examen && x.tiempoExamen !== 0) setSegRestantes(Math.max(60, x.segRestantes || 0));
    setPendiente(null);
    setFase("run");
  };
  const cur = pool[idx];
  const esBlanco = (a) => a === null || a === undefined;
  const marcarRespuesta = (i, v) => setAnswers((prev) => { const n = [...prev]; n[i] = v; return n; });
  const sinContestar = answers.filter(esBlanco).length;
  const corregir = (ans) => pool.map((q, i) => ({
    id: q.id, tema: q.tema, blank: esBlanco(ans[i]),
    ok: !esBlanco(ans[i]) && q._order.indexOf(q.c) === ans[i],
  }));

  const tituloTanda = () => {
    if (modo === "hoy") return `Sesión de hoy · ${bloque.titulo} · ${pool.length} preguntas`;
    if (modo === "pamplona") return `${TITULO_SIMULACRO_PAMPLONA} · ${pool.length} preguntas`;
    if (modo === "refuerzo") return `Refuerzo · ${[...new Set(pool.map((q) => q.tema))].join(", ")} · ${pool.length} preguntas`;
    if (modo === "tema") return `${parteR}${temaUnico} · ${pool.length} preguntas`;
    if (modo === "rango") {
      const lo = Math.min(desde, hasta), hi = Math.max(desde, hasta);
      return `${parteR}${lo}–${parteR}${hi} · ${pool.length} preguntas`;
    }
    if (modo === "falladas") return `Repasar mis fallos · ${pool.length} preguntas`;
    if (modo === "aprendido") return `Repasar lo aprendido · ${pool.length} preguntas`;
    if (modo === "examenreal") return `${tituloExamenReal} · ${pool.length} preguntas`;
    return `Todo el banco · ${pool.length} preguntas`;
  };

  // Guarda la tanda en curso a cada respuesta (y cada segundo del cronómetro en modo examen).
  useEffect(() => {
    if (fase !== "run" || !pool.length) return;
    try {
      localStorage.setItem(CLAVE_TANDA, JSON.stringify({
        v: 1, guardada: Date.now(), titulo: tituloTanda(),
        ids: pool.map((q) => q.id), orders: pool.map((q) => q._order),
        idx, answers, hechas, conf, modo, bloqueSel, examen, tiempoExamen, segRestantes, planFecha, conSeguridad, examenReal,
      }));
    } catch {}
  }, [fase, pool, idx, answers, hechas, conf, segRestantes, tiempoExamen]);
  useEffect(() => { if (fase === "fin") borrarTanda(); }, [fase]);
  // En el móvil la cabecera no se queda fija: al empezar y al cambiar de pregunta, la pantalla
  // sube al principio de la pregunta (o del cronómetro en el simulacro) y la cabecera queda fuera.
  const runRef = useRef(null);
  useEffect(() => {
    if (fase !== "run" || !runRef.current || window.innerWidth > 720) return;
    const arriba = runRef.current.getBoundingClientRect().top + window.scrollY - 8;
    window.scrollTo({ top: Math.max(0, arriba) });
  }, [idx, fase]);

  const finalizar = async (ansParam) => {
    const respDadas = ansParam || answers;
    const rs = corregir(respDadas);
    const next = { ...state, temas: { ...state.temas }, falladas: [...state.falladas], preguntas: { ...(state.preguntas || {}) } };
    rs.forEach((r, i) => {
      // Un acierto marcado «dudo» o «a ciegas» no se sabía: vuelve al repaso como un fallo
      // (sin contar como fallo en las estadísticas).
      // Un acierto a ciegas vuelve como un fallo; uno con duda avanza como un acierto normal
      // (si fue suerte, se fallará en la siguiente vuelta y volverá a empezar).
      const suerte = r.ok && conf[i] === "ciegas";
      const t = next.temas[r.tema] || { vistas: 0, aciertos: 0, fallos: 0 }; t.vistas += 1;
      // Una variante cuenta para su original en la lista de fallos y en el repaso.
      const original = pool[i]?.variante_de || null;
      const idFallos = original || r.id;
      if (r.ok) { t.aciertos += 1; next.falladas = next.falladas.filter((x) => x !== idFallos); }
      else if (!r.blank) { t.fallos += 1; next.falladas = [...next.falladas.filter((x) => x !== idFallos), idFallos]; }
      next.temas[r.tema] = t;
      const pq = next.preguntas[r.id] || { vistas: 0, aciertos: 0, fallos: 0, ultima: null };
      const repaso = siguienteRepaso(pq, suerte ? "suerte" : r.ok ? "ok" : r.blank ? "blanco" : "fallo");
      next.preguntas[r.id] = {
        ...pq,
        vistas: (pq.vistas || 0) + 1,
        aciertos: (pq.aciertos || 0) + (r.ok ? 1 : 0),
        fallos: (pq.fallos || 0) + (!r.ok && !r.blank ? 1 : 0),
        ultima: Date.now(),
        caja: repaso.caja,
        proxima: repaso.proxima,
      };
      if (original) {
        const po = next.preguntas[original] || { vistas: 0, aciertos: 0, fallos: 0, ultima: null };
        const ro = siguienteRepaso(po, suerte ? "suerte" : r.ok ? "ok" : r.blank ? "blanco" : "fallo");
        next.preguntas[original] = { ...po, caja: ro.caja, proxima: ro.proxima };
      }
    });
    // Artículos del núcleo: un acierto a ciegas cuenta como fallo y uno con duda no sube de paso.
    next.nucleo = anotarNucleo(
      state.nucleo,
      rs.map((r, i) => ({ q: pool[i], resultado: !r.ok || conf[i] === "ciegas" ? "fallo" : conf[i] === "dudo" ? "duda" : "ok" })),
      next.falladas.filter((id) => ACTIVA_POR_ID.has(id)),
    );
    // Seguridad: aciertos y fallos según lo seguro que ibas (los blancos no cuentan).
    const confianza = { ...(state.confianza || {}) };
    const seguridadTanda = {};
    rs.forEach((r, i) => {
      const nivel = conf[i];
      if (!nivel || r.blank) return;
      const acum = confianza[nivel] || { aciertos: 0, fallos: 0 };
      confianza[nivel] = { aciertos: acum.aciertos + (r.ok ? 1 : 0), fallos: acum.fallos + (r.ok ? 0 : 1) };
      const tanda = seguridadTanda[nivel] || { aciertos: 0, fallos: 0 };
      seguridadTanda[nivel] = { aciertos: tanda.aciertos + (r.ok ? 1 : 0), fallos: tanda.fallos + (r.ok ? 0 : 1) };
    });
    next.confianza = confianza;
    const a = rs.filter((r) => r.ok).length, f = rs.filter((r) => !r.ok && !r.blank).length, b = rs.filter((r) => r.blank).length;
    // Temas reales que han salido en esta tanda (por si el pool mezcla varios)
    const temasSeleccionados = [...new Set(pool.map((q) => q.tema))];
    const numeros = temasSeleccionados.map((t) => parseInt(t.replace(/\D/g, ""), 10));
    const letra = (temasSeleccionados[0] || "E")[0];

    const titulo = modo === "hoy"
      ? `Sesión de hoy · ${bloque.titulo}`
      : modo === "pamplona"
      ? TITULO_SIMULACRO_PAMPLONA
      : modo === "refuerzo"
      ? `Refuerzo · ${temasSeleccionados.join(", ")}`
      : modo === "tema"
      ? temasSeleccionados.join(" · ")
      : modo === "rango"
        ? `${letra}${Math.min(...numeros)}–${letra}${Math.max(...numeros)}`
        : modo === "examenreal"
          ? tituloExamenReal
          : modo === "aprendido"
          ? "Repasar lo aprendido"
          : modo === "falladas"
            ? "Repasar mis fallos"
            : "Todo el banco";

next.sesiones = [
  ...state.sesiones,
  {
    fecha: Date.now(),
    n: rs.length,
    aciertos: a,
    fallos: f,
    blancos: b,
    examen,
    titulo,
    ...(planFecha && (modo === "hoy" || modo === "pamplona") ? { plan: planFecha } : {}),
    // Detalle para volver a ver la tanda: id, opción elegida (índice original o null) y seguridad.
    detalle: pool.map((q, i) => ({ id: q.id, r: esBlanco(respDadas[i]) ? null : q._order[respDadas[i]], s: conf[i] || null })),
    ...(Object.keys(seguridadTanda).length ? { seguridad: seguridadTanda } : {})
  }
].slice(-200)
  // Solo las 30 últimas guardan el detalle, para que el progreso no crezca sin límite.
  .map((x, k, arr) => (k < arr.length - 30 && x.detalle ? (({ detalle, ...resto }) => resto)(x) : x));
    await persist(next);
    setConfirmFin(false);
    setFase("fin");
  };

  // ── Modo práctica: corrección al momento ──
  // Se puede volver a las preguntas ya corregidas para verlas otra vez (sin cambiar la respuesta).
  const marcarHecha = (i) => setHechas((prev) => { const n = [...prev]; n[i] = true; return n; });
  const verPregunta = (i) => { const h = !!hechas[i]; setIdx(i); setSel(h ? (answers[i] ?? null) : null); setShown(h); };
  const responder = () => { if (sel === null || shown) return; marcarRespuesta(idx, sel); marcarHecha(idx); setShown(true); };
  const enBlanco = () => { if (shown) return; marcarRespuesta(idx, null); marcarHecha(idx); setShown(true); };
  const siguiente = async () => { if (idx + 1 < pool.length) verPregunta(idx + 1); else await finalizar(); };
  const anterior = () => { if (idx > 0) verPregunta(idx - 1); };

  // ── Modo examen: sin corrección hasta el final, navegación libre ──
  const irA = (i) => { if (i >= 0 && i < pool.length) { setIdx(i); setConfirmFin(false); } };

  // Botones de seguridad bajo las opciones (solo si se ha elegido marcarla).
  const chipsSeguridad = (i, bloqueado) => (conSeguridad ? (
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", margin: "-4px 0 14px" }}>
      <span style={{ ...pSmall, margin: 0 }}>¿Cómo de seguro?</span>
      {NIVELES_SEGURIDAD.map((n) => (
        <Chip key={n.id} on={conf[i] === n.id} disabled={bloqueado} onClick={() => marcarConf(i, conf[i] === n.id ? null : n.id)}>{n.nombre}</Chip>
      ))}
    </div>
  ) : null);

  if (fase === "config") {
    const nF = state.falladas.filter((id) => TODAS_ACTIVAS.some((q) => q.id === id)).length;
    const maxTema = parteR === "G" ? totalGeneral : totalEsp;
    const nums = Array.from({ length: maxTema }, (_, i) => i + 1);
    const presets = parteR === "G" ? [[1, 5], [6, 10], [11, 13]] : [[1, 5], [6, 10], [11, 15], [16, 20], [21, 25], [26, 30], [31, 35], [36, 40], [41, 45], [46, 50], [51, 55], [56, 59]];
    const okComenzar =
  (modo === "falladas" && !nF) ||
  (modo === "rango" && !disponiblesRango) ||
  (modo === "tema" && !disponiblesTema) ||
  (modo === "aprendido" && !preguntasAprendido.length) ||
  (modo === "examenreal" && !realesDeExamen(examenReal).length);
    return (
      <Ficha codigo="1ª PRUEBA · TEST" titulo="Configura la tanda">
        <p style={p}>Cuatro opciones, una válida. Corrección como el examen real: cada fallo resta 1/3; en blanco, ni suma ni resta.</p>
        {pendiente && (
          <div style={{ border: `1.5px solid ${C.red}`, borderRadius: 6, padding: 14, marginBottom: 16, background: C.paper }}>
            <Label>Tanda sin terminar</Label>
            <p style={{ ...pSmall, margin: "0 0 10px" }}>
              {pendiente.titulo || "Tanda"}: ibas por la pregunta {(pendiente.idx || 0) + 1} y llevabas {contestadasTanda(pendiente)} contestadas. Se guardó el {new Date(pendiente.guardada || Date.now()).toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" })}. Si empiezas otra tanda, esta se descarta.
            </p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button className="cta" style={ctaPrimary} onClick={continuarTanda}>Continuar donde la dejé</button>
              <button className="cta" style={ctaGhost} onClick={() => { borrarTanda(); setPendiente(null); }}>Descartarla</button>
            </div>
          </div>
        )}
        {pendientesPlan.length > 0 && (
          <div style={{ border: `1.5px solid ${C.amber}`, borderRadius: 6, padding: 14, marginBottom: 16, background: C.paper }}>
            <Label>Sesiones atrasadas</Label>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
              {pendientesPlan.map((d) => (
                <Chip key={d.iso} on={planFecha === d.iso && (modo === "hoy" || modo === "pamplona")} onClick={() => recuperar(d)}>{d.corto} · {d.nombre}</Chip>
              ))}
            </div>
            <p style={{ ...pSmall, margin: 0 }}>Toca una para hacerla ahora; al terminarla queda marcada en el calendario. No hace falta recuperarlas todas: tus fallos no se pierden y salen primero en cualquier sesión.</p>
          </div>
        )}
        <Label>Modo</Label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
          <Chip on={modo === "hoy"} onClick={() => elegirModo("hoy")}>Sesión de hoy</Chip>
          <Chip on={modo === "pamplona"} onClick={() => elegirModo("pamplona")}>Simulacro Pamplona (100)</Chip>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: masModos ? 10 : 16 }}>
          <Chip on={masModos} onClick={() => setMasModos((v) => !v)}>{masModos ? "Menos modos ▴" : "Más modos ▾"}</Chip>
        </div>
        {masModos && <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
          <Chip on={modo === "refuerzo"} onClick={() => elegirModo("refuerzo")}>Refuerzo de temas flojos ({NUM_REFUERZO})</Chip>
          <Chip on={modo === "todos"} onClick={() => setModo("todos")}>Todo el banco ({BANCO.length})</Chip>
          <Chip on={modo === "tema"} onClick={() => setModo("tema")}>Un solo tema</Chip>
          <Chip on={modo === "rango"} onClick={() => setModo("rango")}>Por rango de temas</Chip>
          <Chip
  on={modo === "aprendido"}
  onClick={() => setModo("aprendido")}
  disabled={!temasLeidos.length || !preguntasAprendido.length}
>
  Repaso inteligente ({temasLeidos.length})
</Chip>
          <Chip on={modo === "falladas"} onClick={() => setModo("falladas")} disabled={!nF}>Repasar mis fallos ({nF})</Chip>
          <Chip on={modo === "examenreal"} onClick={() => setModo("examenreal")}>Examen real completo</Chip>
        </div>}

        {modo === "hoy" && (
          <div style={{ border: `1px solid ${C.hair}`, borderRadius: 6, padding: 14, marginBottom: 16, background: C.paper }}>
            <Label>Bloque del día</Label>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
              {BLOQUES_SEMANA.map((b) => (
                <Chip key={b.dia} on={bloqueSel === b.dia} onClick={() => elegirBloque(b.dia)}>{b.nombre} · {b.titulo}</Chip>
              ))}
            </div>
            {(() => {
              // Paso 1 del día que cubre esta sesión (hoy o el atrasado): su repaso de 15 minutos.
              const temaPaso1 = temaRepasoDePlan(planFecha, state);
              if (!temaPaso1) return null;
              const leido = !!(state.diario || {})[planFecha]?.resumen;
              return (
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", margin: "0 0 10px", padding: "8px 0", borderTop: `1px solid ${C.hair}`, borderBottom: `1px solid ${C.hair}` }}>
                  <span style={{ fontFamily: SANS, fontSize: 13, color: leido ? C.ok : C.ink, flex: "1 1 180px" }}>{leido ? "✓ " : ""}Paso 1 · {REPASOS[temaPaso1] ? "Repaso de 15 minutos" : "Resumen"} de {temaPaso1}{planFecha !== hoyIso ? ` (${nombrePlan(planFecha)})` : ""}</span>
                  <button className="cta" style={{ ...(leido ? ctaGhost : ctaPrimary), padding: "7px 12px", fontSize: 12 }} onClick={() => leerRepasoDePlan(planFecha, temaPaso1, state, persist, abrirResumen)}>{leido ? "Volver al repaso" : "Leer el repaso →"}</button>
                </div>
              );
            })()}
            <p style={{ ...pSmall, margin: 0 }}>
              {new Date().getDay() === 6 ? "Hoy es sábado: según el plan toca el simulacro Pamplona. " : new Date().getDay() === 0 ? "Hoy es domingo, día libre en el plan. " : ""}
              {planFecha && planFecha !== hoyIso ? `Recuperas la sesión del ${nombrePlan(planFecha)}. ` : ""}
              {numHoy} preguntas: {textoPlan(planHoy, bloque, numHoy)} Cada artículo sale con una pregunta distinta de la última, si la hay. El bloque pesa unas {pesoBloque(bloque)} de 100 en el examen.
            </p>
          </div>
        )}

        {modo === "pamplona" && (
          <div style={{ border: `1px solid ${C.hair}`, borderRadius: 6, padding: 14, marginBottom: 16, background: C.paper }}>
            <Label>Simulacro con el reparto de Pamplona</Label>
            <p style={{ ...pSmall, margin: 0 }}>{planFecha && planFecha !== hoyIso ? `Recuperas el simulacro del ${nombrePlan(planFecha)}. ` : ""}100 preguntas repartidas por tema según el examen estimado de Pamplona (por ejemplo, 10 de E29 y 4 de E53). Se eligen antes las que no has visto y después las que hace más que no te salen, de exámenes reales y del banco, y van mezcladas, sin muchas seguidas del mismo bloque. Lo recomendado: cronometrado a 100 minutos y marcando la seguridad de cada respuesta.</p>
          </div>
        )}

        {modo !== "falladas" && modo !== "examenreal" && modo !== "hoy" && modo !== "pamplona" && modo !== "refuerzo" && (
          <>
            <Label>Preguntas</Label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
              <Chip on={fuente === "banco"} onClick={() => setFuente("banco")}>Banco de estudio ({PREGUNTAS_ACTIVAS.length})</Chip>
              <Chip on={fuente === "reales"} onClick={() => setFuente("reales")}>De exámenes reales ({REALES_ACTIVAS.length})</Chip>
              <Chip on={fuente === "ambos"} onClick={() => setFuente("ambos")}>Ambos ({TODAS_ACTIVAS.length})</Chip>
            </div>
          </>
        )}

        {modo === "examenreal" && (
          <div style={{ border: `1px solid ${C.hair}`, borderRadius: 6, padding: 14, marginBottom: 16, background: C.paper }}>
            <Label>Examen</Label>
            <select value={examenReal} onChange={(e) => setExamenReal(e.target.value)} style={{ ...selectStyle, width: "100%" }}>
              {[...new Set(EXAMENES_REALES.map((e) => e.grupo || "Otros"))].map((g) => (
                <optgroup key={g} label={g === "Navarra" ? "Navarra" : g === "Navarra · Arquitecto técnico" ? "Navarra · Arquitecto/a técnico/a (solo lo del temario de Pamplona)" : "Otras administraciones (solo normativa estatal del temario)"}>
                  {EXAMENES_REALES.filter((e) => (e.grupo || "Otros") === g).map((e) => <option key={e.codigo} value={e.codigo}>{e.titulo} ({realesDeExamen(e.codigo).length})</option>)}
                </optgroup>
              ))}
            </select>
            <p style={{ ...pSmall, marginTop: 10, marginBottom: 0 }}>Preguntas literales del examen, en su orden y con la respuesta de la plantilla oficial. Se quitan las que no son de tu temario (en los exámenes de otras comunidades, toda su normativa autonómica y municipal), las anuladas, las que han quedado desfasadas por cambios normativos hasta el 21-05-2026 y las pocas cuya respuesta oficial contradice el texto vigente. Algunos exámenes tienen solo tres opciones por pregunta.</p>
          </div>
        )}

        {modo === "tema" && (
          <div style={{ border: `1px solid ${C.hair}`, borderRadius: 6, padding: 14, marginBottom: 16, background: C.paper }}>
            <Label>Parte</Label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
              <Chip on={parteR === "G"} onClick={() => { setParteR("G"); setTemaUnico(1); }}>General (1–{totalGeneral})</Chip>
              <Chip on={parteR === "E"} onClick={() => { setParteR("E"); setTemaUnico(1); }}>Específica (1–{totalEsp})</Chip>
            </div>
            <Label>Tema</Label>
            <select value={temaUnico} onChange={(e) => setTemaUnico(+e.target.value)} style={{ ...selectStyle, width: "100%" }}>
              {nums.map((n) => <option key={n} value={n}>{parteR}{n} · {(parteR === "G" ? TEMAS_GENERAL : TEMAS_ESP)[n - 1]}</option>)}
            </select>
            <p style={{ ...pSmall, marginTop: 10, marginBottom: 0, color: disponiblesTema ? C.ok : C.red }}>
              {disponiblesTema} pregunta(s) disponible(s) en este tema.{!disponiblesTema ? " Aún no hay preguntas aquí; se irá poblando." : ""}
            </p>
          </div>
        )}

        {modo === "falladas" && (
          <div style={{ border: `1px solid ${C.hair}`, borderRadius: 6, padding: 14, marginBottom: 16, background: C.paper }}>
            <Label>Alcance</Label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <Chip on={alcanceFallos === "recientes"} onClick={() => setAlcanceFallos("recientes")}>Últimos 100 fallos ({Math.min(nF, 100)})</Chip>
              <Chip on={alcanceFallos === "todos"} onClick={() => setAlcanceFallos("todos")}>Todos mis fallos ({nF})</Chip>
            </div>
          </div>
        )}

        {modo === "aprendido" && (
          <div style={{ border: `1px solid ${C.hair}`, borderRadius: 6, padding: 14, marginBottom: 16, background: C.paper }}>
            <Label>Selección automática</Label>
            <p style={{ ...pSmall, margin: 0 }}>Mezcla preguntas no vistas, fallos que aún tienes pendientes, fallos históricos y preguntas que llevan tiempo sin aparecer. No cambia tus porcentajes ni borra tus fallos: solo decide mejor la siguiente tanda.</p>
          </div>
        )}

        {modo === "rango" && (
          <div style={{ border: `1px solid ${C.hair}`, borderRadius: 6, padding: 14, marginBottom: 16, background: C.paper }}>
            <Label>Parte</Label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
              <Chip on={parteR === "G"} onClick={() => { setParteR("G"); setDesde(1); setHasta(5); }}>General (1–{totalGeneral})</Chip>
              <Chip on={parteR === "E"} onClick={() => { setParteR("E"); setDesde(1); setHasta(5); }}>Específica (1–{totalEsp})</Chip>
            </div>
            <Label>Atajos</Label>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
              {presets.map(([a, b]) => (
                <Chip key={`${a}-${b}`} on={desde === a && hasta === b} onClick={() => { setDesde(a); setHasta(b); }}>{a}–{b}</Chip>
              ))}
              <Chip on={desde === 1 && hasta === maxTema} onClick={() => { setDesde(1); setHasta(maxTema); }}>Todos</Chip>
            </div>
            <Label>Rango exacto</Label>
            <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
              <span style={{ ...pSmall, margin: 0 }}>Del tema</span>
              <select value={desde} onChange={(e) => setDesde(+e.target.value)} style={selectStyle}>{nums.map((n) => <option key={n} value={n}>{parteR}{n}</option>)}</select>
              <span style={{ ...pSmall, margin: 0 }}>al</span>
              <select value={hasta} onChange={(e) => setHasta(+e.target.value)} style={selectStyle}>{nums.map((n) => <option key={n} value={n}>{parteR}{n}</option>)}</select>
            </div>
            <p style={{ ...pSmall, marginTop: 10, marginBottom: 0, color: disponiblesRango ? C.ok : C.red }}>
              {disponiblesRango} pregunta(s) disponible(s) en este rango.{!disponiblesRango ? " Aún no hay preguntas aquí; se irá poblando." : ""}
            </p>
          </div>
        )}

        {modo === "hoy" && (
          <>
            <Label>Tamaño de la sesión</Label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
              {[[30, "Corta · 30"], [45, "Normal · 45"], [60, "Larga · 60"]].map(([n, t]) => <Chip key={n} on={numHoy === n} onClick={() => setNumHoy(n)}>{t}</Chip>)}
            </div>
          </>
        )}
        {modo === "refuerzo" && (
          <div style={{ border: `1px solid ${C.hair}`, borderRadius: 6, padding: 14, marginBottom: 16, background: C.paper }}>
            <Label>Refuerzo · {NUM_REFUERZO} preguntas</Label>
            <p style={{ ...pSmall, margin: 0 }}>De los temas que más puntos te quitan en el examen estimado (lo que pesa cada tema por lo que fallas en él): {refuerzo.map((r) => `${r.tema} (${r.peso} de 100${r.vistas >= 10 ? `, aciertas el ${Math.round(r.acierto * 100)} %` : ""})`).join(", ")}. Salen más preguntas de los temas que más quitan; en cada tema, hasta la mitad son fallos tuyos pendientes y el resto, sobre todo lo que no has visto. De tus fallos con variantes sale la versión que menos has visto. Es una tanda extra: no cuenta para el calendario. La lista se actualiza sola según vayas mejorando.</p>
          </div>
        )}
        {modo !== "examenreal" && modo !== "hoy" && modo !== "pamplona" && modo !== "refuerzo" && (
          <>
            <Label>Nº de preguntas</Label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
              {[5, 10, 20, 40, 100].map((n) => <Chip key={n} on={num === n} onClick={() => setNum(n)}>{n}</Chip>)}
            </div>
          </>
        )}

        <Label>Simulacro de examen</Label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: examen ? 10 : 18 }}>
          <Chip on={!examen} onClick={() => setExamen(false)}>Practicar (corrección al momento)</Chip>
          <Chip on={examen} onClick={() => setExamen(true)}>Examen cronometrado (sin corrección hasta el final)</Chip>
        </div>
        {examen && (
          <div style={{ border: `1px solid ${C.hair}`, borderRadius: 6, padding: 14, marginBottom: 18, background: C.paper }}>
            <Label>Tiempo del simulacro</Label>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {[30, 60, 90, 100, 120].map((m) => <Chip key={m} on={tiempoExamen === m} onClick={() => setTiempoExamen(m)}>{m} min</Chip>)}
              <Chip on={tiempoExamen === 0} onClick={() => setTiempoExamen(0)}>Sin tiempo</Chip>
            </div>
            <p style={{ ...pSmall, marginTop: 10, marginBottom: 0 }}>Como en el examen real: puedes moverte libremente entre preguntas y cambiar lo marcado hasta que finalices. No se corrige nada sobre la marcha; las respuestas válidas y las explicaciones aparecen todas juntas al terminar. {tiempoExamen ? "El reloj corre desde el primer segundo y no se puede pausar; al agotarse, lo que quede sin contestar cuenta como en blanco." : "Sin tiempo: no hay reloj, para hacerlo a ratos. Cada respuesta se guarda; puedes cerrar la app y seguir donde lo dejaste. Termina cuando tú le des a finalizar."}</p>
          </div>
        )}

        <Label>Seguridad de cada respuesta</Label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: conSeguridad ? 8 : 18 }}>
          <Chip on={!conSeguridad} onClick={() => setConSeguridad(false)}>No marcar</Chip>
          <Chip on={conSeguridad} onClick={() => setConSeguridad(true)}>Marcar seguro, dudo o a ciegas</Chip>
        </div>
        {conSeguridad && <p style={{ ...pSmall, marginBottom: 18 }}>Al contestar, marca cómo de seguro vas. Al final verás cuánto aciertas en cada caso y si te compensa contestar cuando dudas o dejarlo en blanco.</p>}

        <button className="cta" style={ctaPrimary} onClick={iniciar} disabled={okComenzar}>Comenzar</button>
        <p style={{ ...pSmall, marginTop: 14 }}>Temas con preguntas ahora: {temasDisp.length} de 72. El resto se irá poblando.</p>
      </Ficha>
    );
  }
  if (fase === "run" && cur && examen) {
    const contestadas = pool.length - sinContestar;
    const marcada = answers[idx];
    const ultima = idx + 1 === pool.length;
    const bajoTiempo = !!tiempoExamen && segRestantes <= 300;
    return (
      <div ref={runRef} className="pantalla-test">
        {tiempoExamen ? (
          <div style={{ textAlign: "center", padding: "18px 16px 14px", background: bajoTiempo ? C.redSoft : C.hairA, borderRadius: 8, marginBottom: 14, border: `1.5px solid ${bajoTiempo ? C.red : C.hair}` }}>
            <div style={{ fontFamily: MONO, fontSize: 48, fontWeight: 700, letterSpacing: 3, color: bajoTiempo ? C.red : C.ink, lineHeight: 1 }}>{fmtTime(segRestantes)}</div>
            <div style={{ fontFamily: MONO, fontSize: 10.5, letterSpacing: 0.5, color: bajoTiempo ? C.red : C.ink2, marginTop: 6 }}>
              {bajoTiempo ? "⚠ ÚLTIMOS 5 MINUTOS" : `tiempo restante · simulacro de ${tiempoExamen} min`}
            </div>
            <button className="cta" style={{ ...ctaGhost, marginTop: 10, padding: "6px 12px", fontSize: 11.5 }} onClick={() => setTiempoExamen(0)}>Seguir sin tiempo</button>
          </div>
        ) : (
          <div style={{ textAlign: "center", padding: "12px 16px", background: C.hairA, borderRadius: 8, marginBottom: 14, border: `1.5px solid ${C.hair}` }}>
            <div style={{ fontFamily: MONO, fontSize: 13, fontWeight: 700, letterSpacing: 1, color: C.ink }}>SIN TIEMPO</div>
            <div style={{ fontFamily: SANS, fontSize: 12, color: C.ink2, marginTop: 4 }}>Cada respuesta se guarda. Puedes cerrar la app y seguir donde lo dejaste.</div>
          </div>
        )}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(90px,1fr))", gap: 8, marginBottom: 16 }}>
          <Stat n={`${contestadas}/${pool.length}`} label="contestadas" />
          <Stat n={sinContestar} label="sin contestar" accent={sinContestar ? C.amber : C.ok} />
        </div>
        <Ficha codigo={`${cur.tema} · ${temaTitulo(cur.tema)}`} titulo={`Pregunta ${idx + 1} / ${pool.length}`}>
          <p style={{ ...p, fontWeight: 600, fontSize: 16 }}>{cur.q}</p>
          <div style={{ display: "grid", gap: 8, margin: "16px 0" }}>
            {cur._order.map((origIdx, shownIdx) => (
              <button key={shownIdx} onClick={() => marcarRespuesta(idx, marcada === shownIdx ? null : shownIdx)} className="opt"
                style={{ textAlign: "left", padding: "12px 14px", background: marcada === shownIdx ? C.hairA : C.card, border: `1.5px solid ${marcada === shownIdx ? C.ink : C.hair}`, borderRadius: 4, cursor: "pointer", fontFamily: SANS, fontSize: 14.5, color: C.ink, display: "flex", gap: 10, lineHeight: 1.45 }}>
                <span style={{ fontFamily: MONO, fontWeight: 700, color: C.ink2 }}>{String.fromCharCode(97 + shownIdx)})</span>
                <span>{cur.o[origIdx]}</span>
              </button>
            ))}
          </div>
          {chipsSeguridad(idx, false)}
          <p style={{ ...pSmall, marginBottom: 14 }}>
            {esBlanco(marcada)
              ? "Sin contestar. Puedes dejarla en blanco y volver a ella antes de finalizar."
              : "Pulsa otra opción para cambiarla, o la misma para dejarla en blanco."}
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
            <button className="cta" style={ctaGhost} onClick={() => irA(idx - 1)} disabled={idx === 0}>← Anterior</button>
            <button className="cta" style={ctaGhost} onClick={() => irA(idx + 1)} disabled={ultima}>Siguiente →</button>
            <button className="cta" style={ctaPrimary} onClick={() => (sinContestar ? setConfirmFin(true) : finalizar())}>Finalizar y corregir</button>
          </div>
          {confirmFin && (
            <div style={{ border: `1.5px solid ${C.amber}`, borderRadius: 4, padding: 14, marginBottom: 16, background: C.paper }}>
              <p style={{ ...pSmall, margin: "0 0 10px" }}>Quedan <b>{sinContestar}</b> pregunta(s) sin contestar: contarán como en blanco (ni suman ni restan). ¿Finalizar y corregir?</p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button className="cta" style={ctaPrimary} onClick={() => finalizar()}>Sí, finalizar</button>
                <button className="cta" style={ctaGhost} onClick={() => setConfirmFin(false)}>Seguir contestando</button>
                <button className="cta" style={ctaGhost} onClick={() => irA(answers.findIndex(esBlanco))}>Ir a la primera sin contestar</button>
              </div>
            </div>
          )}
          <Label>Navegación · {pool.length} preguntas</Label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {pool.map((q, i) => {
              const hecha = !esBlanco(answers[i]); const actual = i === idx;
              return (
                <button key={q.id} onClick={() => irA(i)} className="opt" title={`Pregunta ${i + 1} · ${hecha ? "contestada" : "sin contestar"}`}
                  style={{ minWidth: 34, height: 30, padding: "0 6px", borderRadius: 4, cursor: "pointer", fontFamily: MONO, fontSize: 12, fontWeight: 700,
                    background: actual ? C.ink : hecha ? C.hairA : C.card, color: actual ? C.paper : hecha ? C.ink : C.ink2,
                    border: `1.5px solid ${actual ? C.ink : hecha ? C.ink2 : C.hair}` }}>{i + 1}</button>
              );
            })}
          </div>
        </Ficha>
      </div>
    );
  }
  if (fase === "run" && cur) {
    const barajada = cur._order.some((o, k) => o !== k);
    return (
      <div ref={runRef} className="pantalla-test">
      <Ficha codigo={`${cur.tema} · ${temaTitulo(cur.tema)}`} titulo={`Pregunta ${idx + 1} / ${pool.length}`}>
        {modo === "hoy" && (() => {
          const reg = state.nucleo?.[unidadDe(cur)];
          const texto = !unidadDe(cur) ? "Completa la sesión" : !empezada(reg) ? "Artículo nuevo" : superada(reg) ? "Superado · mantenimiento" : reg.a === 0 && !reg.media ? "Lo fallaste la última vez" : `Repaso · ${reg.a} de ${PARA_SUPERAR} aciertos`;
          return <p style={{ ...pSmall, fontFamily: MONO, fontSize: 11, margin: "-4px 0 8px" }}>{texto}</p>;
        })()}
        <p style={{ ...p, fontWeight: 600, fontSize: 16 }}>{cur.q}</p>
        <div style={{ display: "grid", gap: 8, margin: "16px 0" }}>
          {cur._order.map((origIdx, shownIdx) => {
            const isC = origIdx === cur.c; let bg = C.card, border = C.hair;
            if (shown) { if (isC) { bg = C.okSoft; border = C.ok; } else if (sel === shownIdx) { bg = C.redSoft; border = C.red; } }
            else if (sel === shownIdx) border = C.ink;
            return (
              <button key={shownIdx} onClick={() => !shown && setSel(shownIdx)} disabled={shown} className="opt fila-opcion"
                style={{ textAlign: "left", padding: "12px 14px", background: bg, border: `1.5px solid ${border}`, borderRadius: 4, cursor: shown ? "default" : "pointer", fontFamily: SANS, fontSize: 14.5, color: C.ink, display: "flex", gap: 10, lineHeight: 1.45 }}>
                <span style={{ fontFamily: MONO, fontWeight: 700, color: shown && isC ? C.ok : C.ink2 }}>{String.fromCharCode(97 + shownIdx)})</span>
                <span style={{ flex: 1 }}>{cur.o[origIdx]}</span>
                {shown && barajada && <span className="etq-opcion" style={{ fontFamily: MONO, fontSize: 10, color: C.ink2, alignSelf: "center", whiteSpace: "nowrap" }}>orig. {String.fromCharCode(97 + origIdx)})</span>}
              </button>
            );
          })}
        </div>
        {chipsSeguridad(idx, shown)}
        {shown && (
          <div style={{ borderLeft: `3px solid ${C.slate}`, padding: "8px 14px", background: C.card, margin: "4px 0 16px" }}>
            <div style={{ fontFamily: MONO, fontSize: 10.5, letterSpacing: 1, color: C.slate, marginBottom: 4 }}>EXPLICACIÓN</div>
            {barajada && <p style={{ ...pSmall, margin: "0 0 6px", fontStyle: "italic" }}>Como ya la habías visto, las opciones salen barajadas. La explicación usa las letras originales (las de «orig.»).</p>}
            <Explicacion q={cur} />
            {(sel === null || cur._order[sel] !== cur.c) && <ApuntarRegla key={cur.id} q={cur} state={state} persist={persist} />}
          </div>
        )}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {idx > 0 && <button className="cta" style={ctaGhost} onClick={anterior}>← Anterior</button>}
          {!shown && <button className="cta" style={ctaPrimary} onClick={responder} disabled={sel === null}>Comprobar</button>}
          {!shown && <button className="cta" style={ctaGhost} onClick={enBlanco}>Dejar en blanco</button>}
          {shown && <button className="cta" style={ctaPrimary} onClick={siguiente}>{idx + 1 < pool.length ? "Siguiente →" : "Ver resultado"}</button>}
          {(() => {
            const libre = hechas.findIndex((h) => !h);
            const actual = libre === -1 ? pool.length - 1 : libre;
            return actual > idx + 1 ? <button className="cta" style={ctaGhost} onClick={() => verPregunta(actual)}>Ir a la pregunta {actual + 1} →</button> : null;
          })()}
        </div>
      </Ficha>
      </div>
    );
  }
  if (fase === "repite") {
    const qr = cola[0];
    if (!qr) {
      return (
        <Ficha codigo="REPETIR FALLOS" titulo={`Acertados los ${rondaRep.total} fallos`}>
          <p style={p}>{rondaRep.intentos === rondaRep.total ? "Todos a la primera." : `Te ha costado ${rondaRep.intentos} intentos.`} Acertarlos ahora no los da por aprendidos: te volverán a salir en las próximas sesiones.</p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button className="cta" style={ctaPrimary} onClick={() => setFase("config")}>Otra tanda</button>
            {pool.length > 0 && <button className="cta" style={ctaGhost} onClick={() => setFase("fin")}>Volver al resultado</button>}
          </div>
        </Ficha>
      );
    }
    const acierto = selRep !== null && qr._order[selRep] === qr.c;
    const siguienteRep = () => {
      setCola((c) => (acierto ? c.slice(1) : [...c.slice(1), c[0]]));
      setSelRep(null); setShownRep(false);
    };
    return (
      <Ficha codigo={`REPETIR FALLOS · quedan ${cola.length} de ${rondaRep.total}`} titulo={`${qr.tema} · ${temaTitulo(qr.tema)}`}>
        <p style={{ ...p, fontWeight: 600, fontSize: 16 }}>{qr.q}</p>
        <div style={{ display: "grid", gap: 8, margin: "16px 0" }}>
          {qr._order.map((origIdx, shownIdx) => {
            const isC = origIdx === qr.c; let bg = C.card, border = C.hair;
            if (shownRep) { if (isC) { bg = C.okSoft; border = C.ok; } else if (selRep === shownIdx) { bg = C.redSoft; border = C.red; } }
            else if (selRep === shownIdx) border = C.ink;
            return (
              <button key={shownIdx} onClick={() => !shownRep && setSelRep(shownIdx)} disabled={shownRep} className="opt"
                style={{ textAlign: "left", padding: "12px 14px", background: bg, border: `1.5px solid ${border}`, borderRadius: 4, cursor: shownRep ? "default" : "pointer", fontFamily: SANS, fontSize: 14.5, color: C.ink, display: "flex", gap: 10, lineHeight: 1.45 }}>
                <span style={{ fontFamily: MONO, fontWeight: 700, color: shownRep && isC ? C.ok : C.ink2 }}>{String.fromCharCode(97 + shownIdx)})</span>
                <span>{qr.o[origIdx]}</span>
              </button>
            );
          })}
        </div>
        {shownRep && (
          <div style={{ borderLeft: `3px solid ${acierto ? C.ok : C.red}`, padding: "8px 14px", background: C.card, margin: "4px 0 16px" }}>
            <div style={{ fontFamily: MONO, fontSize: 10.5, letterSpacing: 1, color: acierto ? C.ok : C.red, marginBottom: 4 }}>{acierto ? "ACERTADA · SALE DE LA RONDA" : "OTRA VEZ · VUELVE AL FINAL"}</div>
            <Explicacion q={qr} />
          </div>
        )}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {!shownRep && <button className="cta" style={ctaPrimary} disabled={selRep === null} onClick={() => { setShownRep(true); setRondaRep((r) => ({ ...r, intentos: r.intentos + 1 })); }}>Comprobar</button>}
          {shownRep && <button className="cta" style={ctaPrimary} onClick={siguienteRep}>{acierto && cola.length === 1 ? "Terminar" : "Siguiente →"}</button>}
          <button className="cta" style={ctaGhost} onClick={() => setFase(pool.length ? "fin" : "config")}>Dejar la ronda</button>
        </div>
      </Ficha>
    );
  }
  if (fase === "fin") {
    const rs = corregir(answers);
    const a = rs.filter((r) => r.ok).length, f = rs.filter((r) => !r.ok && !r.blank).length, b = rs.filter((r) => r.blank).length;
    const neto = a - f / 3, sobre30 = pool.length ? Math.max(0, (neto / pool.length) * 30) : 0;
    const aprobado = sobre30 >= 15;
    const visibles = pool
      .map((q, i) => ({ q, i, r: rs[i] }))
      .filter(({ r, i }) => (filtroRev === "fallos" ? !r.ok && !r.blank : filtroRev === "blancos" ? r.blank : filtroRev === "seguroMal" ? !r.ok && !r.blank && conf[i] === "seguro" : true));
    // Lo que se marcó como «seguro» y se falló: datos mal aprendidos, lo primero que corregir.
    const seguroMal = rs.filter((r, i) => !r.ok && !r.blank && conf[i] === "seguro").length;
    const nombreSeguridad = (i) => (NIVELES_SEGURIDAD.find((n) => n.id === conf[i]) || {}).nombre;
    return (
      <>
      <Ficha codigo={examen ? "RESULTADO · SIMULACRO DE EXAMEN" : "RESULTADO"} titulo={examen ? `Simulacro corregido (criterio real, ${tiempoExamen ? `${tiempoExamen} min` : "sin tiempo"})` : "Tanda corregida (criterio real)"}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(110px,1fr))", gap: 12, marginBottom: 18 }}>
          <Stat n={a} label="aciertos" accent={C.ok} /><Stat n={f} label="fallos (−1/3)" accent={C.red} />
          <Stat n={b} label="en blanco" /><Stat n={neto.toFixed(2)} label="nota neta" />
        </div>
        <div style={{ borderLeft: `3px solid ${aprobado ? C.ok : C.red}`, padding: "10px 14px", background: C.card, marginBottom: examen ? 14 : 18 }}>
          <p style={{ ...pSmall, margin: 0 }}>Equivalente sobre 30: <b style={{ fontFamily: MONO, color: aprobado ? C.ok : C.red }}>{sobre30.toFixed(2)}</b> pts. Corte de la 1ª prueba: 15/30. En duda razonable, contesta; en duda total, blanco.</p>
        </div>
        {examen && (
          <div style={{ marginBottom: 18 }}>
            <div style={{ position: "relative", height: 10, background: C.hair, borderRadius: 5 }}>
              <div style={{ position: "absolute", left: 0, top: 0, height: "100%", width: `${Math.min(100, (sobre30 / 30) * 100)}%`, background: aprobado ? C.ok : C.red, borderRadius: 5 }} />
              <div title="Corte: 15/30" style={{ position: "absolute", left: "50%", top: -3, bottom: -3, width: 2, background: C.ink }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 10, color: C.ink2, marginTop: 4 }}>
              <span>0</span><span>corte · 15</span><span>30</span>
            </div>
          </div>
        )}
        {(() => {
          const filas = NIVELES_SEGURIDAD.map((n) => {
            let ok = 0, ko = 0;
            rs.forEach((r, i) => { if (conf[i] === n.id && !r.blank) { if (r.ok) ok += 1; else ko += 1; } });
            const acum = (state.confianza || {})[n.id] || { aciertos: 0, fallos: 0 };
            return { ...n, ok, ko, consejo: consejoSeguridad(acum.aciertos, acum.fallos) };
          }).filter((x) => x.ok + x.ko > 0);
          if (!filas.length) return null;
          return (
            <div style={{ marginBottom: 18 }}>
              <Label>Según lo seguro que ibas</Label>
              <div style={{ display: "grid", gap: 6 }}>
                {filas.map((x) => (
                  <div key={x.id} style={{ borderBottom: `1px solid ${C.hair}`, paddingBottom: 6 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 10, fontFamily: MONO, fontSize: 12.5, color: C.ink }}>
                      <b>{x.nombre}</b>
                      <span><b style={{ color: C.ok }}>{x.ok}✓</b> · <b style={{ color: C.red }}>{x.ko}✗</b> · {Math.round((x.ok / (x.ok + x.ko)) * 100)}% en esta tanda</span>
                    </div>
                    <p style={{ ...pSmall, margin: "2px 0 0" }}>{x.consejo.pct !== null ? `En total aciertas el ${x.consejo.pct}%. ` : ""}{x.consejo.texto}</p>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}
        {(() => {
          // Cómo quedan los artículos del núcleo que han salido (el estado ya está guardado).
          const claves = [...new Set(pool.map(unidadDe).filter(Boolean))];
          if (!claves.length) return null;
          const manana = Date.now() + 1.5 * 86_400_000;
          const g = { superados: [], manana: 0, masTarde: 0 };
          for (const k of claves) {
            const reg = (state.nucleo || {})[k]; if (!empezada(reg)) continue;
            if (superada(reg)) g.superados.push(UNIDAD.get(k)); else if (reg.proxima <= manana) g.manana += 1; else g.masTarde += 1;
          }
          return (
            <div style={{ marginBottom: 14 }}>
              <Label>Artículos del núcleo en esta tanda ({claves.length})</Label>
              <p style={{ ...pSmall, margin: 0 }}>
                {g.manana ? <><b>{g.manana}</b> {g.manana === 1 ? "vuelve" : "vuelven"} {g.manana > 18 ? "en las próximas sesiones, al principio" : "al empezar la próxima sesión"}. </> : null}
                {g.masTarde ? <><b>{g.masTarde}</b> {g.masTarde === 1 ? "vuelve" : "vuelven"} más adelante, con otra pregunta. </> : null}
                {g.superados.length ? <><b>{g.superados.length}</b> {g.superados.length === 1 ? "superado" : "superados"}: {g.superados.map((u) => u.titulo).slice(0, 6).join("; ")}{g.superados.length > 6 ? "…" : "."}</> : null}
              </p>
              {f + b > 0 && <p style={{ ...pSmall, margin: "6px 0 0" }}>No hace falta repetir los fallos ahora: lee su explicación abajo. Lo que los fija es recordarlos otro día.</p>}
            </div>
          );
        })()}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button className="cta" style={ctaPrimary} onClick={() => setFase("config")}>Otra tanda</button>
          {f + b > 0 && <button className="cta" style={ctaGhost} onClick={() => {
            const falladas = pool.filter((q, i) => !rs[i].ok).map((q) => ({ ...q, _order: ordenOpciones(q) }));
            setCola(shuffle(falladas)); setSelRep(null); setShownRep(false); setRondaRep({ total: falladas.length, intentos: 0 }); setFase("repite");
          }}>{f + b === 1 ? "Repetir el fallo ahora (opcional)" : `Repetir los ${f + b} fallos ahora (opcional)`}</button>}
        </div>
      </Ficha>

      <Ficha codigo="REVISIÓN" titulo="Pregunta a pregunta">
        <p style={p}>Aquí está la corrección completa: la opción válida, lo que marcaste y la explicación de cada pregunta. La puedes volver a ver más adelante en Progreso, en «Últimas tandas».</p>
        <RevisionTanda items={pool.map((q, i) => ({ q, elegida: esBlanco(answers[i]) ? null : q._order[answers[i]], conf: conf[i] || null }))} state={state} persist={persist} />
        <button className="cta" style={ctaGhost} onClick={() => setFase("config")}>Otra tanda</button>
      </Ficha>
      </>
    );
  }
  return null;
}
