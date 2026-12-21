import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { TEMAS_GENERAL, TEMAS_ESP, temaTitulo, esGeneral, temaNum, totalGeneral, totalEsp } from "./data/temas.js";
import { PREGUNTAS } from "./data/preguntas.js";
import { REALES, EXAMENES_REALES } from "./data/reales.js";
import { RESUMENES } from "./data/resumenes.js";
import { REPASOS } from "./data/repasos.js";
import { SUPUESTOS } from "./data/supuestos.js";
import { loadState, saveState, reconectar, hayPendiente, alCambiarFuera, syncDisponible, getCodigo, setCodigo, codigoSeguro, generarCodigoSeguro } from "./lib/storage.js";
import { prepararSinConexion } from "./lib/offline.js";
import { supabase } from "./lib/supabase.js";
import { TEXTOS_TEMAS } from "./data/textosTemas.js";
import { REPARTO_PAMPLONA, BLOQUES_SEMANA, bloqueDelDia, pesoBloque } from "./data/reparto.js";
import { siguienteRepaso, preguntasVencidas, resumenCajas, NIVELES_SEGURIDAD, consejoSeguridad } from "./lib/repaso.js";
import { semanaPlan, sesionesPendientes, isoLocal, fechaDeIso, planDelDia } from "./lib/plan.js";

// El historial conserva todas las preguntas contestadas. El banco de estudio,
// en cambio, excluye las retiradas tras una auditoría editorial.
const esPreguntaActiva = (pregunta) => pregunta.estado !== "retirada";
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
const REALES_ACTIVAS = quitarDuplicadas(REALES.filter(esPreguntaActiva));
const PREGUNTAS_ACTIVAS = quitarDuplicadas(PREGUNTAS.filter(esPreguntaActiva));
const TODAS_ACTIVAS = [...PREGUNTAS_ACTIVAS, ...REALES_ACTIVAS];
// Repaso espaciado: solo entran los temas que tienen alguna pregunta en el reparto estimado de
// Pamplona. Los fallos de los demás siguen saliendo en las sesiones de su bloque y en «Repasar mis fallos» (en «Más modos»).
const entraEnRepaso = (tema) => (REPARTO_PAMPLONA[tema] || 0) > 0;
// Variantes de fallos: preguntas nuevas sobre el mismo artículo que una pregunta fallada (campo
// variante_de con el id de la original). No entran solas en el repaso ni en el simulacro: cuando a la
// original le toca repaso sale, en su lugar, la versión que menos has visto, y el resultado cuenta para
// la original. Así el repaso obliga a saber la regla y no a recordar la pregunta.
const VARIANTES = new Map();
for (const q of TODAS_ACTIVAS) {
  if (!q.variante_de) continue;
  if (!VARIANTES.has(q.variante_de)) VARIANTES.set(q.variante_de, []);
  VARIANTES.get(q.variante_de).push(q);
}
const ACTIVAS_REPASO = TODAS_ACTIVAS.filter((q) => entraEnRepaso(q.tema) && !q.variante_de);
// Las preguntas ya vistas salen con las opciones barajadas, para que no sirva acordarse de la posición.
// No se barajan las que tienen opciones que dependen del orden («Todas…», «Ninguna…», «a) y c)…»).
const DEPENDE_ORDEN = /anteriores|todas (las|ellas|son)|ninguna (de|es)|ambas|las dos|[a-d]\)\s*(y|e|o)\s*[a-d]\)/i;
// Todas las preguntas, también retiradas y repetidas, para ver tandas antiguas.
const PREGUNTA_POR_ID = new Map([...PREGUNTAS, ...REALES].map((q) => [q.id, q]));
const realesDeExamen = (codigo) =>
  ((EXAMENES_REALES.find((e) => e.codigo === codigo) || {}).preguntas || []).filter(esPreguntaActiva);

/* ---------- TOKENS (tablero de delineación) ---------- */
// Los valores son variables CSS: cambian solas con el atributo data-theme del <div id="app-wrap">.
const C = {
  paper: "var(--c-paper)", card: "var(--c-card)", ink: "var(--c-ink)", ink2: "var(--c-ink2)", hair: "var(--c-hair)", hairA: "var(--c-hair-a)",
  red: "var(--c-red)", redSoft: "var(--c-redsoft)", ok: "var(--c-ok)", okSoft: "var(--c-oksoft)", slate: "var(--c-slate)", amber: "var(--c-amber)",
};
const INK_FIJA = "#1C1B19"; // texto sobre subrayados: siempre oscuro, el fondo pastel no cambia con el tema
const MONO = "ui-monospace, 'SF Mono', 'Cascadia Mono', 'Roboto Mono', Menlo, Consolas, monospace";
const SANS = "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

const defaultState = () => ({ temas: {}, falladas: [], supuestos: {}, sesiones: [], leidos: {}, preguntas: {}, notasResumen: {}, confianza: {} });
// Compatibilidad con estados guardados antes de introducir preguntas, notasResumen o confianza.
const normalizarEstado = (s) => {
  const base = s || defaultState();
  return migrarDuplicadas({
    ...base,
    temas: base.temas || {},
    falladas: base.falladas || [],
    sesiones: base.sesiones || [],
    preguntas: base.preguntas || {},
    notasResumen: base.notasResumen || {},
    confianza: base.confianza || {},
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
const netasDe = (s) => (s.aciertos || 0) - (s.fallos || 0) / 3;
const fmtNum = (x, d = 1) => x.toFixed(d).replace(".", ",");
const TITULO_SIMULACRO_PAMPLONA = "Simulacro Pamplona";
const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Mezcla la tanda repartiendo las preguntas de cada bloque de la semana a lo largo de toda ella,
// para que no salgan muchas seguidas de lo mismo (por ejemplo, veinte de suelo al principio).
const BLOQUE_DE_TEMA = new Map(BLOQUES_SEMANA.flatMap((b) => b.temas.map((t) => [t, b.dia])));
const intercalar = (lista) => {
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
const ordenOpciones = (q) => (q && Array.isArray(q.o) ? q.o.map((_, i) => i) : [0, 1, 2, 3]);

// No modifica el historial: solamente decide qué preguntas merecen volver a
// aparecer hoy. La prioridad combina el fallo aún pendiente, el rendimiento
// histórico y el tiempo transcurrido desde la última vez que se vio.
// Plan de cada día de lunes a viernes: 1) repaso de 15 minutos de un tema, 2) test (sesión de hoy)
// y 3) repetir los fallos del test. Lo hecho se guarda en state.diario[fecha] = { resumen, repetidos }.
// El tema del repaso sale de los temas del bloque con «Repaso de 15 minutos» (src/data/repasos.js) o, si no
// hay ninguno, de los dos que más puntos quitan entre los que tienen resumen. Se elige el de mayor
// puntos que quita (peso × % de fallo) × días desde que se leyó por última vez (sin leer nunca, primero):
// así cada tema vuelve con una frecuencia proporcional a lo que cuesta. Una vez abierto, queda fijo ese día.
const recortarDiario = (diario) => Object.fromEntries(Object.entries(diario).sort(([x], [y]) => (x < y ? -1 : 1)).slice(-40));
const temaResumenDelDia = (bloque, state, hoyIso) => {
  if (!bloque) return null;
  const fijado = state.diario?.[hoyIso]?.resumen;
  if (fijado) return fijado;
  const conPeso = bloque.temas.filter((t) => (REPARTO_PAMPLONA[t] || 0) > 0);
  const conRepaso = conPeso.filter((t) => REPASOS[t]);
  const candidatos = (conRepaso.length ? conRepaso : conPeso.filter((t) => RESUMENES[t]))
    .map((t) => {
      const st = state.temas?.[t] || {}; const vistas = st.vistas || 0;
      const acierto = vistas >= 10 ? (st.aciertos || 0) / vistas : 0.5;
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
const temaRepasoDePlan = (iso, state) => {
  if (!iso) return null;
  const item = planDelDia(fechaDeIso(iso));
  return item.tipo === "bloque" ? temaResumenDelDia(item.bloque, state, iso) : null;
};
// Abre el repaso de ese día y lo deja marcado como leído en state.diario[iso].
const leerRepasoDePlan = (iso, tema, state, persist, abrirResumen) => {
  const d = (state.diario || {})[iso] || {};
  if (!d.resumen) persist({ ...state, diario: recortarDiario({ ...(state.diario || {}), [iso]: { ...d, resumen: tema } }) });
  abrirResumen(tema);
};
// Refuerzo: los temas que más preguntas te cuestan en el examen estimado de Pamplona, es decir,
// lo que pesa cada tema en el reparto por lo que fallas en él (con menos de 10 contestadas se toma un 50 %).
const temasRefuerzo = (temas = {}, n = 5) => Object.entries(REPARTO_PAMPLONA)
  .filter(([, peso]) => peso > 0)
  .map(([tema, peso]) => {
    const st = temas[tema] || {}; const vistas = st.vistas || 0;
    const acierto = vistas >= 10 ? (st.aciertos || 0) / vistas : 0.5;
    return { tema, peso, acierto, vistas, pierdes: peso * (1 - acierto) };
  })
  .sort((a, b) => b.pierdes - a.pierdes)
  .slice(0, n);
const NUM_REFUERZO = 15;
const seleccionarAdaptativas = (preguntas, historial, falladas, cantidad, pesoTema = null) => {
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

  while (resultado.length < Math.min(cantidad, disponibles.length)) {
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
    disponibles.splice(disponibles.indexOf(elegido), 1);
  }

  return resultado;
};

const fmtTime = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export default function App() {
  const [state, setState] = useState(null);
  const [saving, setSaving] = useState("idle");
  const [tab, setTab] = useState("inicio");
  // Sesión elegida en el calendario de Inicio (un día atrasado o el de hoy) para abrirla en Test.
  const [preset, setPreset] = useState(null);
  const abrirSesion = (pr) => { setPreset(pr); setTab("test"); };
  // Resumen elegido desde «Hoy toca» (paso 1 del día) para abrirlo directamente en Resúmenes.
  const [resumenPreset, setResumenPreset] = useState(null);
  const abrirResumen = (t) => { setResumenPreset(t); setTab("resumenes"); };
  const irATab = (k) => { setResumenPreset(null); setTab(k); };
  const [darkMode, setDarkMode] = useState(() => {
    try { return localStorage.getItem("opo-dark-mode") === "1"; } catch { return false; }
  });

  // Uso sin conexión: null (no se sabe o no se puede), "preparando", "lista" o "fallo".
  const [sinConexion, setSinConexion] = useState(null);

  useEffect(() => {
    const quitarAviso = alCambiarFuera((s) => setState(normalizarEstado(s)));
    loadState().then((s) => { setState(normalizarEstado(s)); setSaving(hayPendiente() ? "pendiente" : "idle"); });

    let lista = false;
    const preparar = async () => {
      if (lista) return;
      const r = await prepararSinConexion();
      lista = r !== false; // null: este navegador no lo admite, no hay que insistir
      setSinConexion(r === null ? null : r ? "lista" : "fallo");
    };
    if ("serviceWorker" in navigator && import.meta.env.PROD) setSinConexion("preparando");
    preparar();

    // Al volver la conexión (y cada minuto, por si el aviso del navegador no llega) se sube lo pendiente.
    const intentar = async () => {
      if (navigator.onLine === false) return;
      preparar();
      const ok = await reconectar();
      setSaving((v) => (v === "saving" ? v : ok ? "idle" : "pendiente"));
    };
    window.addEventListener("online", intentar);
    const id = setInterval(intentar, 60_000);
    return () => { quitarAviso(); window.removeEventListener("online", intentar); clearInterval(id); };
  }, []);

  const persist = useCallback(async (next) => {
    setState(next); setSaving("saving");
    const ok = await saveState(next); setSaving(ok ? "idle" : hayPendiente() ? "pendiente" : "error");
  }, []);

  const toggleDark = () => {
    setDarkMode((v) => {
      const next = !v;
      try { localStorage.setItem("opo-dark-mode", next ? "1" : "0"); } catch {}
      return next;
    });
  };

  if (!state) return (
    <div style={{ ...wrap, display: "flex", alignItems: "center", justifyContent: "center" }} data-theme={darkMode ? "dark" : "light"}>
      <style>{baseCSS}</style>
      <div style={{ fontFamily: MONO, color: C.ink2 }}>Cargando expediente…</div>
    </div>
  );

  return (
    <div style={wrap} data-theme={darkMode ? "dark" : "light"}>
      <style>{baseCSS}</style>
      <Header tab={tab} setTab={irATab} saving={saving} sinConexion={sinConexion} darkMode={darkMode} toggleDark={toggleDark} />
      <main style={{ maxWidth: 920, margin: "0 auto", padding: "0 18px 64px" }}>
        {tab === "inicio" && <Inicio state={state} persist={persist} setTab={setTab} abrirSesion={abrirSesion} abrirResumen={abrirResumen} reload={() => loadState().then((s) => setState(normalizarEstado(s)))} />}
        {tab === "temas" && <VistaLectura state={state} persist={persist} />}
        {tab === "resumenes" && <Resumenes state={state} persist={persist} inicial={resumenPreset} />}
        {tab === "test" && <Test state={state} persist={persist} preset={preset} clearPreset={() => setPreset(null)} abrirResumen={abrirResumen} />}
        {tab === "supuestos" && <Supuestos state={state} persist={persist} />}
        {tab === "progreso" && <Progreso state={state} persist={persist} abrirSesion={abrirSesion} />}
      </main>
    </div>
  );
}

function Header({ tab, setTab, saving, sinConexion, darkMode, toggleDark }) {
  const tabs = [["inicio", "Inicio"], ["temas", "Leer temas"], ["resumenes", "Resúmenes"], ["test", "Test · 1ª"], ["supuestos", "Supuestos · 2ª"], ["progreso", "Progreso"]];
  return (
    <header className="cabecera" style={{ borderBottom: `2px solid ${C.ink}`, marginBottom: 24, background: C.paper }}>
      <div style={{ maxWidth: 920, margin: "0 auto", padding: "14px 18px 0" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
          <div>
            <div style={{ fontFamily: MONO, fontSize: 11, letterSpacing: 2, color: C.red, fontWeight: 700 }}>COAVN · OPOSICIÓN ENERO 2027</div>
            <h1 style={{ fontFamily: SANS, fontSize: 22, fontWeight: 800, margin: "2px 0 0", color: C.ink, letterSpacing: -0.4 }}>Arquitecto/a — Ayuntamiento de Pamplona</h1>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button onClick={toggleDark} title="Cambiar tema" style={{
              fontFamily: MONO, fontSize: 11, padding: "5px 10px", border: `1.5px solid ${C.hair}`,
              background: "transparent", color: C.ink2, borderRadius: 4, cursor: "pointer",
            }}>{darkMode ? "☀ Claro" : "☾ Oscuro"}</button>
            <div style={{ fontFamily: MONO, fontSize: 10.5, lineHeight: 1.6, color: saving === "error" ? C.red : saving === "pendiente" ? C.amber : C.ink2 }}>
              {saving === "saving" ? "guardando…" : saving === "error" ? "⚠ sin guardar" : saving === "pendiente" ? "● guardado aquí, se subirá con conexión" : "● guardado"}
              {sinConexion && (
                <div style={{ color: sinConexion === "lista" ? C.ok : sinConexion === "fallo" ? C.red : C.ink2 }}>
                  {sinConexion === "lista" ? "✈ lista sin conexión" : sinConexion === "fallo" ? "✈ aún no lista sin conexión" : "✈ preparando uso sin conexión…"}
                </div>
              )}
            </div>
          </div>
        </div>
        <nav style={{ display: "flex", gap: 2, marginTop: 12, flexWrap: "wrap" }}>
          {tabs.map(([k, label]) => (
            <button key={k} onClick={() => setTab(k)} className="navbtn" style={{
              fontFamily: MONO, fontSize: 12, padding: "8px 12px", border: "none", cursor: "pointer",
              background: tab === k ? C.ink : "transparent", color: tab === k ? C.paper : C.ink2,
              borderTopLeftRadius: 4, borderTopRightRadius: 4, fontWeight: tab === k ? 700 : 500,
            }}>{label}</button>
          ))}
        </nav>
      </div>
    </header>
  );
}

/* ---------- INICIO + sincronización ---------- */
// Lo que toca hoy según la semana tipo del plan de estudio, con la semana en un calendario:
// cada día hecho, pendiente u hoy. Tocar un día pendiente abre su sesión en Test.
// Un día atrasado se puede «saltar»: cuenta como hecho sin tanda (state.planSaltados).
function HoyToca({ state, persist, abrirSesion, abrirResumen }) {
  const hoy = new Date();
  const dia = hoy.getDay();
  const bloque = bloqueDelDia(hoy);
  const vencidas = preguntasVencidas(ACTIVAS_REPASO, state.preguntas, state.falladas).length;
  const simulacros = (state.sesiones || []).filter((s) => s.titulo === TITULO_SIMULACRO_PAMPLONA).slice(-6);
  const [, refrescar] = useState(0); // para repintar al descartar la tanda a medias (vive en localStorage)
  const saltados = state.planSaltados || [];
  const refuerzo = temasRefuerzo(state.temas);
  const semana = semanaPlan(state.sesiones, hoy, saltados);
  const tandaAMedias = leerTanda();
  const pendientes = sesionesPendientes(state.sesiones, hoy, saltados);
  // Saltar un día atrasado: queda como hecho y, si la tanda a medias era la de ese día, se descarta.
  const saltar = (d) => {
    if (tandaAMedias && tandaAMedias.planFecha === d.iso) borrarTanda();
    persist({ ...state, planSaltados: [...new Set([...saltados, d.iso])] });
  };
  const deHoy = semana.find((d) => d.iso === isoLocal(hoy));
  const hoyIso = isoLocal(hoy);
  const diaHoy = (state.diario || {})[hoyIso] || {};
  const temaRes = temaResumenDelDia(bloque, state, hoyIso);
  const leerResumen = (t) => {
    if (!diaHoy.resumen) persist({ ...state, diario: recortarDiario({ ...(state.diario || {}), [hoyIso]: { ...diaHoy, resumen: t } }) });
    abrirResumen(t);
  };
  // Última sesión de hoy guardada (para repetir sus fallos desde aquí si se salió del resultado).
  const sesionHoy = [...(state.sesiones || [])].reverse().find((s) => s.plan === hoyIso && String(s.titulo || "").startsWith("Sesión de hoy") && s.detalle);
  const titulo = bloque ? `${bloque.nombre} · ${bloque.titulo}` : dia === 6 ? "Sábado · Simulacro Pamplona" : "Domingo · Día libre";
  // Lo que se marca como «seguro» tiene que acertarse siempre: el objetivo es 100 para asegurar 90.
  const seguro = (state.confianza || {}).seguro;
  const nSeguro = seguro ? (seguro.aciertos || 0) + (seguro.fallos || 0) : 0;
  const abrir = (d) => abrirSesion(d.item.tipo === "simulacro" ? { modo: "pamplona", fecha: d.iso } : { modo: "hoy", bloque: d.item.bloque.dia, fecha: d.iso });
  const estilo = {
    hecha: { bg: C.okSoft, border: C.ok, color: C.ok, marca: "✓ hecha" },
    saltada: { bg: "transparent", border: C.ok, color: C.ok, marca: "saltada (cuenta como hecha; tócala si al final quieres hacerla)" },
    pendiente: { bg: C.redSoft, border: C.red, color: C.red, marca: "pendiente" },
    hoy: { bg: C.card, border: C.ink, color: C.ink, marca: "hoy" },
    futura: { bg: "transparent", border: C.hair, color: C.ink2, marca: "" },
    libre: { bg: "transparent", border: C.hair, color: C.ink2, marca: "" },
    antes: { bg: "transparent", border: C.hair, color: C.ink2, marca: "" },
  };
  return (
    <Ficha codigo="HOY TOCA" titulo={titulo}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 4, marginBottom: 12 }}>
        {semana.map((d) => {
          const e = estilo[d.estado];
          const pulsable = d.estado === "pendiente" || d.estado === "hoy" || d.estado === "saltada";
          return (
            <button key={d.iso} className="opt" disabled={!pulsable} onClick={() => abrir(d)}
              title={`${d.largo} · ${d.nombre}${e.marca ? ` · ${e.marca}` : ""}`}
              style={{ minWidth: 0, padding: "6px 2px", borderRadius: 4, border: `1.5px solid ${e.border}`, background: e.bg, cursor: pulsable ? "pointer" : "default", textAlign: "center", fontFamily: MONO, color: e.color }}>
              <div style={{ fontSize: 11, fontWeight: 700 }}>{d.corto}</div>
              <div style={{ fontSize: 9.5, marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{d.estado === "hecha" ? "✓" : d.estado === "saltada" ? "salt." : d.estado === "pendiente" ? "pend." : d.estado === "hoy" ? "hoy" : d.estado === "libre" ? "libre" : d.item.tipo === "simulacro" ? "simul." : "·"}</div>
            </button>
          );
        })}
      </div>
      {tandaAMedias && (
        <div style={{ border: `1.5px solid ${C.red}`, borderRadius: 6, padding: 12, marginBottom: 12 }}>
          <p style={{ ...pSmall, margin: "0 0 8px" }}>Tienes una tanda sin terminar: {tandaAMedias.titulo || "tanda"}, con {contestadasTanda(tandaAMedias)} contestadas.</p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button className="cta" style={ctaPrimary} onClick={() => abrirSesion({ continuar: true })}>Continuar donde la dejé →</button>
            <button className="cta" style={ctaGhost} onClick={() => { borrarTanda(); refrescar((n) => n + 1); }}>Descartarla</button>
          </div>
        </div>
      )}
      {bloque && deHoy && (deHoy.estado === "hoy" || deHoy.estado === "hecha") && (() => {
        const hecho1 = !!diaHoy.resumen, hecho2 = deHoy.estado === "hecha", hecho3 = hecho2 && !!diaHoy.repetidos;
        const st = state.temas?.[temaRes] || {}; const vistasRes = st.vistas || 0;
        const paso = (n, hecho, tituloPaso, contenido) => (
          <div style={{ display: "flex", gap: 10, padding: "10px 0", borderTop: n > 1 ? `1px solid ${C.hair}` : "none" }}>
            <div style={{ flexShrink: 0, width: 26, height: 26, borderRadius: 13, border: `1.5px solid ${hecho ? C.ok : C.ink}`, background: hecho ? C.okSoft : "transparent", color: hecho ? C.ok : C.ink, fontFamily: MONO, fontWeight: 700, fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>{hecho ? "✓" : n}</div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 14.5, color: hecho ? C.ok : C.ink, marginBottom: 4 }}>{tituloPaso}</div>
              {contenido}
            </div>
          </div>
        );
        return (
          <div style={{ border: `1.5px solid ${C.ink}`, borderRadius: 6, padding: "6px 12px", marginBottom: 12 }}>
            {temaRes && paso(1, hecho1, REPASOS[temaRes] ? `Repaso de 15 minutos · ${temaRes}` : `Repaso · resumen de ${temaRes} (15 min)`, (
              <>
                <p style={{ ...pSmall, margin: "0 0 8px" }}>{temaTitulo(temaRes)}. Es, de este bloque, el tema que más puntos te quita: pesa {REPARTO_PAMPLONA[temaRes]} de 100{vistasRes >= 10 ? ` y aciertas el ${Math.round(((st.aciertos || 0) / vistasRes) * 100)} %` : ""}. {REPASOS[temaRes] ? `Lee las ${REPASOS[temaRes].reglas.length} reglas con su trampa y las tablas antes del test.` : "Lee las tablas y las reglas antes del test."}</p>
                <button className="cta" style={hecho1 ? ctaGhost : ctaPrimary} onClick={() => leerResumen(temaRes)}>{REPASOS[temaRes] ? (hecho1 ? "Volver al repaso" : "Leer el repaso →") : (hecho1 ? "Volver al resumen" : "Leer el resumen →")}</button>
              </>
            ))}
            {paso(2, hecho2, "Test · sesión de hoy", (
              <>
                <p style={{ ...pSmall, margin: hecho2 ? 0 : "0 0 8px" }}>{hecho2 ? "Hecha." : <>30 preguntas: los <b>{vencidas}</b> fallos que vuelven hoy (como mucho, el 60 %), mezclados con preguntas de {bloque.detalle}, unas {pesoBloque(bloque)} de 100 en el examen.</>}</p>
                {!hecho2 && <button className="cta" style={hecho1 || !temaRes ? ctaPrimary : ctaGhost} onClick={() => abrir(deHoy)}>Empezar la sesión →</button>}
              </>
            ))}
            {paso(3, hecho3, "Repetir los fallos", (
              <>
                <p style={{ ...pSmall, margin: hecho2 && !hecho3 && sesionHoy ? "0 0 8px" : 0 }}>{hecho3 ? "Hecho." : "Al acabar el test, repite los fallos hasta acertar cada uno. Lee la explicación entera y, en los que ibas seguro, apunta la regla en una línea."}</p>
                {hecho2 && !hecho3 && sesionHoy && <button className="cta" style={ctaPrimary} onClick={() => abrirSesion({ repetirSesion: sesionHoy.fecha })}>Repetir los fallos de hoy →</button>}
              </>
            ))}
          </div>
        );
      })()}
      {dia === 6 && deHoy?.estado !== "hecha" && <p style={p}>Simulacro de 100 con el reparto de Pamplona, a 100 minutos y marcando la seguridad. Después, 20 minutos para mirar los fallos.</p>}
      {deHoy?.estado === "hecha" && !bloque && <p style={p}>La sesión de hoy ya está hecha.{pendientes.length ? " Si te apetece, puedes recuperar una atrasada." : ""}</p>}
      {dia === 0 && <p style={p}>Día libre.{pendientes.length ? " Si te apetece, puedes recuperar una sesión atrasada." : ""} Mañana vuelven {vencidas} fallos{vencidas ? " como mínimo" : ""}.</p>}
      {pendientes.length > 0 && (
        <div style={{ marginBottom: 12 }}>
          <Label>Atrasadas · toca una para hacerla</Label>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
            {pendientes.map((d) => {
              const temaAtr = temaRepasoDePlan(d.iso, state);
              const leidoAtr = !!(state.diario || {})[d.iso]?.resumen;
              return (
              <span key={d.iso} style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", width: "100%" }}>
                <span className="chip-atrasada"><Chip onClick={() => abrir(d)}>{d.corto} · {d.nombre}</Chip></span>
                {temaAtr && (
                  <button className="opt" onClick={() => leerRepasoDePlan(d.iso, temaAtr, state, persist, abrirResumen)} title="Paso 1 de ese día: el repaso de 15 minutos"
                    style={{ fontFamily: MONO, fontSize: 11.5, padding: "6px 10px", borderRadius: 20, cursor: "pointer", border: `1.5px solid ${leidoAtr ? C.ok : C.ink}`, background: "transparent", color: leidoAtr ? C.ok : C.ink }}>{leidoAtr ? "✓ " : ""}Repaso {temaAtr}</button>
                )}
                <button className="opt" onClick={() => saltar(d)} title="Marcarla como hecha sin hacerla"
                  style={{ fontFamily: MONO, fontSize: 11.5, padding: "6px 10px", borderRadius: 20, cursor: "pointer", border: `1.5px dashed ${C.hair}`, background: "transparent", color: C.ink2 }}>Saltar</button>
              </span>
              );
            })}
          </div>
          <p style={{ ...pSmall, margin: 0 }}>Cada una sigue los tres pasos: «Repaso» abre el de ese día; al terminar el test, repite los fallos. No hace falta recuperarlas todas. Tus fallos no se pierden: se acumulan y salen primero en la siguiente sesión. Si solo puedes hacer una, mejor la de hoy; si un día puedes más, recupera la atrasada que más pesa. Si no la vas a hacer, «Saltar» la marca como hecha y la quita de aquí.</p>
        </div>
      )}
      {simulacros.length > 0 && (
        <p style={{ ...pSmall, fontFamily: MONO }}>
          Simulacros Pamplona (netas): {simulacros.map((s) => fmtNum(netasDe(s))).join(" · ")} · objetivo 100 · corte 50
        </p>
      )}
      {nSeguro >= 10 && (
        <p style={{ ...pSmall, fontFamily: MONO, color: seguro.aciertos / nSeguro >= 0.95 ? C.ok : C.red }}>
          Cuando marcas «seguro» aciertas el {Math.round((seguro.aciertos / nSeguro) * 100)} % · objetivo: 100 %
        </p>
      )}
      {deHoy && deHoy.estado === "hoy" && !bloque && <button className="cta" style={ctaPrimary} onClick={() => abrir(deHoy)}>{dia === 6 ? "Empezar el simulacro →" : "Empezar la sesión de hoy →"}</button>}
      <div style={{ borderTop: `1px solid ${C.hair}`, marginTop: 16, paddingTop: 12 }}>
        <Label>¿Tienes más tiempo? · Refuerzo</Label>
        <p style={{ ...pSmall, margin: "0 0 10px" }}>{NUM_REFUERZO} preguntas de los temas que más puntos te quitan en el examen (lo que pesan por lo que fallas): {refuerzo.map((r) => `${r.tema}${r.vistas >= 10 ? ` (${Math.round(r.acierto * 100)} %)` : ""}`).join(", ")}. Con corrección al momento; es una tanda extra y no cuenta para el calendario.</p>
        <button className="cta" style={ctaGhost} onClick={() => abrirSesion({ modo: "refuerzo" })}>Hacer un refuerzo →</button>
      </div>
    </Ficha>
  );
}

function Inicio({ state, persist, setTab, abrirSesion, abrirResumen, reload }) {
  const [codigo, setCod] = useState(getCodigo());
  const [backupMsg, setBackupMsg] = useState(null); // { ok, texto }
  const [syncMsg, setSyncMsg] = useState(null);
  const fileInputRef = useRef(null);
  const vistas = Object.values(state.temas).reduce((a, t) => a + (t.vistas || 0), 0);
  const aciertos = Object.values(state.temas).reduce((a, t) => a + (t.aciertos || 0), 0);
  const fallos = Object.values(state.temas).reduce((a, t) => a + (t.fallos || 0), 0);
  const pct = vistas ? Math.round((aciertos / vistas) * 100) : 0;
  // Nota neta con el criterio real de la 1ª prueba: cada fallo resta 1/3 y los
  // blancos ni suman ni restan. El porcentaje bruto de aciertos siempre pinta
  // mejor que la nota que saldría en el examen, así que se muestran los dos.
  const pctNeto = vistas ? Math.round(Math.max(0, (aciertos - fallos / 3) / vistas) * 100) : 0;
  const guardarCodigo = async () => {
    const limpio = codigo.trim();
    if (limpio && !codigoSeguro(limpio)) {
      setSyncMsg({ ok: false, texto: "Usa al menos 20 caracteres. Mejor genera un código aleatorio." });
      return;
    }
    if (!setCodigo(limpio)) {
      setSyncMsg({ ok: false, texto: "No se ha podido guardar el código." });
      return;
    }
    setCod(limpio);
    await reload();
    setSyncMsg({ ok: true, texto: limpio ? "Código guardado y sincronización activada." : "Sincronización desactivada." });
  };

  const generarCodigo = () => {
    const nuevo = generarCodigoSeguro();
    setCod(nuevo);
    setSyncMsg({ ok: true, texto: "Código aleatorio generado. Guárdalo y úsalo en tus otros dispositivos." });
  };

  const copiarCodigo = async () => {
    try {
      await navigator.clipboard.writeText(codigo.trim());
      setSyncMsg({ ok: true, texto: "Código copiado." });
    } catch {
      setSyncMsg({ ok: false, texto: "No se ha podido copiar automáticamente." });
    }
  };

  const exportarProgreso = () => {
    const payload = { app: "oposicion-pamplona", version: 2, exportadoEl: new Date().toISOString(), data: state };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `oposicion-pamplona-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMsg({ ok: true, texto: "Backup descargado." });
  };

  const importarProgreso = async (file) => {
    try {
      const json = JSON.parse(await file.text());
      if (!json || typeof json !== "object" || !json.data || typeof json.data !== "object") {
        throw new Error("el archivo no tiene el formato esperado");
      }
      if (!window.confirm("Esto sustituirá tu progreso actual en este dispositivo por el del backup. ¿Continuar?")) return;
      await saveState(json.data);
      await reload();
      setBackupMsg({ ok: true, texto: "Progreso importado correctamente." });
    } catch (e) {
      setBackupMsg({ ok: false, texto: `Error al importar: ${e.message}` });
    }
  };

  return (
    <div>
      <HoyToca state={state} persist={persist} abrirSesion={abrirSesion} abrirResumen={abrirResumen} />
      <Ficha codigo="PLAN DE ATAQUE" titulo="Cómo se gana esta plaza">
        <p style={p}>Dos pruebas eliminatorias que se suman. La <b>1ª</b> (test, 100 preguntas, 30 pts, penaliza 1/3, mínimo 15) y la <b>2ª</b> (supuestos, 70 pts, mínimo 35). <b>Primero el test, apuntando a 100 de 100 para asegurar 90; los supuestos, después.</b></p>
        <p style={p}>Sin consulta de textos en ninguna prueba: hay que llevar artículos, plazos y umbrales memorizados. Por eso el test cita el artículo en cada explicación.</p>
      </Ficha>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 12, margin: "18px 0" }}>
        <Stat n={PREGUNTAS_ACTIVAS.length} label="preguntas activas" />
        <Stat n={REALES_ACTIVAS.length} label="preguntas de exámenes reales" />
        <Stat n={vistas} label="respondidas" />
        <Stat n={`${pct}%`} label="aciertos brutos" accent={pct >= 70 ? C.ok : pct >= 50 ? C.amber : C.red} />
        <Stat n={`${pctNeto}%`} label="neto (−1/3 por fallo)" accent={pctNeto >= 50 ? C.ok : pctNeto >= 35 ? C.amber : C.red} />
        <Stat n={SUPUESTOS.length} label="supuestos" />
      </div>

      <Ficha codigo="SINCRONIZACIÓN" titulo="Mismo progreso en tus 3 dispositivos">
        {syncDisponible() ? (
          <>
            <p style={pSmall}>La sincronización usa el código como credencial. Usa uno largo y único; lo más seguro es generarlo aleatoriamente y copiarlo a tus otros dispositivos.</p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
              <input value={codigo} onChange={(e) => setCod(e.target.value)} placeholder="mín. 20 caracteres"
                autoComplete="off" spellCheck={false}
                style={{ fontFamily: MONO, fontSize: 13, padding: "9px 12px", border: `1.5px solid ${C.hair}`, borderRadius: 4, background: C.card, color: C.ink, flex: "1 1 260px" }} />
              <button className="cta" style={ctaGhost} onClick={generarCodigo}>Generar seguro</button>
              <button className="cta" style={ctaGhost} onClick={copiarCodigo} disabled={!codigo.trim()}>Copiar</button>
              <button className="cta" style={ctaPrimary} onClick={guardarCodigo}>Guardar y sincronizar</button>
            </div>
            {syncMsg && <p style={{ ...pSmall, marginTop: 8, color: syncMsg.ok ? C.ok : C.red }}>{syncMsg.texto}</p>}
            {getCodigo() && (
              <p style={{ ...pSmall, marginTop: 8, color: codigoSeguro(getCodigo()) ? C.ok : C.red }}>
                {codigoSeguro(getCodigo()) ? "Código activo con longitud segura." : "Tu código activo es antiguo y corto. Cámbialo por uno generado aleatoriamente."}
              </p>
            )}
          </>
        ) : (
          <p style={pSmall}>Ahora mismo el progreso se guarda solo en este dispositivo. Para sincronizar entre los tres, configura Supabase (ver README) y rellena las variables de entorno; entonces aparecerá aquí el campo de código.</p>
        )}
      </Ficha>

      <Ficha codigo="COPIA DE SEGURIDAD" titulo="Backup de tu progreso">
        <p style={pSmall}>Tu progreso vive en este dispositivo{getCodigo() ? " (y sincronizado con tu código)" : ", sin copia en ningún otro sitio"}. Descarga un archivo de vez en cuando por si pierdes el móvil o cambias de dispositivo sin haber configurado un código.</p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
          <button className="cta" style={ctaGhost} onClick={exportarProgreso}>Exportar progreso</button>
          <button className="cta" style={ctaGhost} onClick={() => fileInputRef.current?.click()}>Importar progreso</button>
          <input ref={fileInputRef} type="file" accept="application/json" style={{ display: "none" }}
            onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) importarProgreso(f); }} />
        </div>
        {backupMsg && <p style={{ ...pSmall, marginTop: 8, color: backupMsg.ok ? C.ok : C.red }}>{backupMsg.texto}</p>}
      </Ficha>

      <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
        <button className="cta" style={ctaPrimary} onClick={() => setTab("test")}>Empezar un test →</button>
        <button className="cta" style={ctaGhost} onClick={() => setTab("resumenes")}>Ver resúmenes</button>
        <button className="cta" style={ctaGhost} onClick={() => setTab("supuestos")}>Supuestos</button>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   COLORES DE SUBRAYADO
   ═══════════════════════════════════════════════════════════════════════ */
const COLORES_SUB = { amarillo: "#FDE068", verde: "#86EFAC", rosa: "#F9A8D4" };

/* ═══════════════════════════════════════════════════════════════════════
   PARSER DE TEMAS (Formato A + Formato B + fallback plain)
   ═══════════════════════════════════════════════════════════════════════ */

// Detecta el formato dominante del texto
function detectarFormato(texto) {
  const primeras = texto.split("\n").slice(0, texto.startsWith("TEMA 35.") ? 55 : 15).join("\n");
  if (/^={5,}/m.test(primeras) || /^#{5,}/m.test(primeras)) return "A";
  if (/^Tema\s+\d+\.\-/m.test(primeras) || /^(CAPÍTULO|TÍTULO|Artículo\s+\d+)/m.test(primeras)) return "B";
  return "plain";
}

// Tokeniza una línea en tipo semántico
function tipificarLinea(linea, formato) {
  const t = linea.trimEnd();
  const tl = t.trimStart();

  // ── Marcadores Formato A ─────────────────────────────────────────────
  if (/^={5,}/.test(t)) return { tipo: "hrA", texto: "" };
  if (/^#{5,}/.test(t)) return { tipo: "hrB", texto: "" };
  if (/^-{5,}/.test(t)) return { tipo: "hrC", texto: "" };
  if (/^>>>\s?/.test(t)) return { tipo: "aviso", texto: t.replace(/^>>>\s?/, "") };
  if (/^(BLOQUE|PARTE)\s+\S+\s*[—\-]/.test(t)) return { tipo: "seccionA", texto: t };
  if (/^\d+\.\s+[A-ZÁÉÍÓÚÜÑ0-9 ,:;()—\-]+$/.test(t)) return { tipo: "seccionA", texto: t };
  if (/^(DATOS CLAVE|TRAMPAS DE EXAMEN|TRAMPAS|FUENTES)(\s*[:–—]|\s*$)/i.test(t))
    return { tipo: "seccionFinal", texto: t };

  // ── Marcadores Formato B ─────────────────────────────────────────────
  if (/^(TÍTULO|CAPÍTULO|SECCIÓN)\s+/i.test(t) && t === t.toUpperCase())
    return { tipo: "cabMayor", texto: t };
  if (/^Artículo\s+(\d+[\w]*)\.\s*/i.test(t)) {
    const m = t.match(/^Artículo\s+(\d+[\w]*)\./i);
    return { tipo: "articulo", num: m[1], texto: t };
  }
  if (/^(Disposición\s+(adicional|transitoria|derogatoria|final)|ANEXO\s)/i.test(t))
    return { tipo: "disposicion", texto: t };
  if (/^(Preámbulo|Exposición de motivos|decreto:|dispongo:)/i.test(tl))
    return { tipo: "encabSeccion", texto: t };

  // ── Primera línea tipo "Tema N.-" (solo informativa, no la primera vez) ─
  if (/^Tema\s+\d+\.\-/.test(t)) return { tipo: "tituloTema", texto: t };

  // ── Vacía ────────────────────────────────────────────────────────────
  if (!t.trim()) return { tipo: "vacia", texto: "" };

  return { tipo: "parrafo", texto: t };
}

// Construye el TOC a partir de los tokens
function construirTOC(tokens) {
  return tokens
    .filter((tk) => ["cabMayor", "articulo", "disposicion", "seccionA", "seccionFinal"].includes(tk.tipo))
    .map((tk, i) => ({ ...tk, ancla: `tl-${i}-${tk.tipo}` }));
}

// Divide el contenido en segmentos según los subrayados (offsets de char)
function splitByMarks(contenido, marks) {
  if (!contenido) return [];
  if (!marks.length) return [{ text: contenido, markId: null }];
  const sorted = [...marks]
    .filter((m) => m.inicio >= 0 && m.fin <= contenido.length && m.fin > m.inicio)
    .sort((a, b) => a.inicio - b.inicio);
  const segs = [];
  let pos = 0;
  for (const m of sorted) {
    if (m.inicio > pos) segs.push({ text: contenido.slice(pos, m.inicio), markId: null });
    segs.push({ text: contenido.slice(m.inicio, m.fin), markId: m.id, color: m.color });
    pos = m.fin;
  }
  if (pos < contenido.length) segs.push({ text: contenido.slice(pos), markId: null });
  return segs;
}

// Offset de carácter de un nodo de texto dentro de un contenedor DOM
function getCharOffset(container, node, offsetInNode) {
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  let count = 0;
  let cur;
  while ((cur = walker.nextNode())) {
    if (cur === node) return count + offsetInNode;
    count += cur.nodeValue.length;
  }
  return count + offsetInNode;
}

// Offset de carácter bajo un punto de pantalla (x, y) — usado por el modo
// subrayado táctil, que no depende de la selección nativa del navegador.
function caretOffsetFromPoint(container, x, y) {
  let node, offset;
  if (document.caretRangeFromPoint) {
    const range = document.caretRangeFromPoint(x, y);
    if (!range) return null;
    node = range.startContainer; offset = range.startOffset;
  } else if (document.caretPositionFromPoint) {
    const pos = document.caretPositionFromPoint(x, y);
    if (!pos) return null;
    node = pos.offsetNode; offset = pos.offset;
  } else return null;
  if (!container.contains(node)) return null;
  return getCharOffset(container, node, offset);
}

/* ═══════════════════════════════════════════════════════════════════════
   ÍNDICE DE 72 TEMAS (lista completa para el sidebar)
   ═══════════════════════════════════════════════════════════════════════ */
const LISTA_TEMAS = [
  ...TEMAS_GENERAL.map((t, i) => ({ codigo: `G${i + 1}`, serie: "G", numero: i + 1, titulo: t })),
  ...TEMAS_ESP.map((t, i)     => ({ codigo: `E${i + 1}`, serie: "E", numero: i + 1, titulo: t })),
];

/* ═══════════════════════════════════════════════════════════════════════
   COMPONENTE PRINCIPAL — VISTA DE LECTURA
   ═══════════════════════════════════════════════════════════════════════ */
function VistaLectura({ state, persist }) {
  const leidos = state?.leidos || {};
  const marcarLeido = (codigo, val) => {
    persist({ ...state, leidos: { ...leidos, [codigo]: val } });
  };
  const [busqueda, setBusqueda] = useState("");
  const [seleccionado, setSeleccionado] = useState(null);
  const [contenido, setContenido] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);
  const [fullscreen, setFullscreen] = useState(false);
  const raizRef = useRef(null);

  const [sidebarVisible, setSidebarVisible] = useState(true);

  useEffect(() => {
    const onChange = () => {
      const activa = !!document.fullscreenElement;
      setFullscreen(activa);
      setSidebarVisible(!activa); // al entrar en pantalla completa, oculta la lista; al salir, la recupera
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) raizRef.current?.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.();
  };
  const [disponibles, setDisponibles] = useState(null);
  const [fontSize, setFontSize] = useState(() => {
    try { return parseInt(localStorage.getItem("lect-fs") || "15", 10); } catch { return 15; }
  });
  const [sidebarAbierto, setSidebarAbierto] = useState(false);
  const [tocAbierto, setTocAbierto] = useState(false);
  const [subrayados, setSubrayados] = useState([]);
  const [popup, setPopup] = useState(null); // { inicio, fin, x, y }
  const [subrayadoModo, setSubrayadoModo] = useState(() => {
    try { return localStorage.getItem("lect-subrayado-modo") === "1"; } catch { return false; }
  });
  const [anclaSub, setAnclaSub] = useState(null); // { offset, x, y } — primer toque en modo subrayado
  const contenedorRef = useRef(null);
  const bodyRef = useRef(null);
  const popupRef = useRef(null);

  // Lista de códigos disponibles
  useEffect(() => {
    if (!supabase) return;
    supabase.from("temas").select("codigo").then(({ data }) => {
      if (data) setDisponibles(new Set([...data.map((r) => r.codigo), ...Object.keys(TEXTOS_TEMAS)]));
    });
  }, []);

  // Cierra popup al hacer clic fuera
  useEffect(() => {
    if (!popup) return;
    const abiertoEn = Date.now();
    const close = (e) => {
      // En móvil, tras seleccionar texto con el dedo el navegador dispara un
      // mousedown/touchstart "fantasma" ~300ms después sobre el propio texto
      // (no el popup): sin este margen, el popup se cerraba solo antes de
      // poder tocar un color.
      if (Date.now() - abiertoEn < 400) return;
      if (popupRef.current && !popupRef.current.contains(e.target)) setPopup(null);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("touchstart", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("touchstart", close);
    };
  }, [popup]);

  // El tema (claro/oscuro) es global — ver toggleDark en el Header. Aquí solo alias a los tokens.
  const bg = C.paper, bgCard = C.card, tinta = C.ink, tinta2 = C.ink2, borde = C.hair;

  const persistFs = (v) => { setFontSize(v); try { localStorage.setItem("lect-fs", String(v)); } catch {} };

  const temasFiltrados = useMemo(() => {
    const q = busqueda.toLowerCase();
    if (!q) return LISTA_TEMAS;
    return LISTA_TEMAS.filter((t) => t.codigo.toLowerCase().includes(q) || t.titulo.toLowerCase().includes(q));
  }, [busqueda]);

  const cargarTema = useCallback(async (tema) => {
    setSeleccionado(tema);
    setContenido(null);
    setError(null);
    setCargando(true);
    setSidebarAbierto(false);
    setSubrayados([]);
    setPopup(null);
    setAnclaSub(null);
    if (contenedorRef.current) contenedorRef.current.scrollTop = 0;
    if (!supabase && !TEXTOS_TEMAS[tema.codigo]) {
      setError("Supabase no está configurado (faltan la URL o la clave publicable).");
      setCargando(false);
      return;
    }
    try {
      let texto = TEXTOS_TEMAS[tema.codigo] || null;
      if (!texto) {
        const { data, error: err } = await supabase
          .from("temas").select("contenido").eq("codigo", tema.codigo).maybeSingle();
        if (err) throw err;
        texto = data?.contenido;
      }
      if (!texto) {
        setError(`El tema ${tema.codigo} no tiene texto disponible todavía.`);
      } else {
        setContenido(texto);
        const codigo = getCodigo();
        if (codigo && supabase) {
          const { data: subs } = await supabase
            .from("subrayados").select("id, inicio, fin, color")
            .eq("codigo", codigo).eq("tema_codigo", tema.codigo);
          setSubrayados(subs || []);
        }
      }
    } catch (e) {
      setError(`Error de red: ${e.message}`);
    }
    setCargando(false);
  }, []);

  // TOC (solo para el índice navegable — el cuerpo se renderiza como texto plano)
  const { toc, formato } = useMemo(() => {
    if (!contenido) return { toc: [], formato: null };
    const fmt = detectarFormato(contenido);
    if (fmt === "plain") return { toc: [], formato: "plain" };
    const tks = contenido.split("\n").map((l) => tipificarLinea(l, fmt));
    return { toc: construirTOC(tks), formato: fmt };
  }, [contenido]);

  // Segmentos de texto con/sin subrayado
  const segments = useMemo(() => splitByMarks(contenido || "", subrayados), [contenido, subrayados]);

  // Captura de selección de texto
  const handleSeleccion = useCallback(() => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !bodyRef.current) return;
    const range = sel.getRangeAt(0);
    if (!bodyRef.current.contains(range.commonAncestorContainer)) return;
    const inicio = getCharOffset(bodyRef.current, range.startContainer, range.startOffset);
    const fin    = getCharOffset(bodyRef.current, range.endContainer,   range.endOffset);
    if (fin <= inicio) return;
    const rects = range.getClientRects();
    if (!rects.length) return;
    const last = rects[rects.length - 1];
    setPopup({ inicio, fin, x: last.left + last.width / 2, y: last.bottom + 8 });
  }, []);

  const guardarSubrayado = useCallback(async (color) => {
    if (!popup || !seleccionado) return;
    const codigo = getCodigo();
    const mark = { inicio: popup.inicio, fin: popup.fin, color, tema_codigo: seleccionado.codigo };
    setPopup(null);
    window.getSelection()?.removeAllRanges();
    if (supabase && codigo) {
      const { data, error: err } = await supabase
        .from("subrayados").insert({ ...mark, codigo })
        .select("id, inicio, fin, color").single();
      if (!err && data) setSubrayados((prev) => [...prev, data]);
    } else {
      setSubrayados((prev) => [...prev, { id: Date.now(), ...mark }]);
    }
  }, [popup, seleccionado]);

  // Modo subrayado táctil: en vez de depender de la selección nativa (que en
  // móvil/tablet abre el menú del sistema de copiar/pegar y se come el gesto),
  // el usuario toca el inicio y luego el final del pasaje a subrayar.
  const toggleSubrayadoModo = useCallback(() => {
    setSubrayadoModo((v) => {
      const nv = !v;
      try { localStorage.setItem("lect-subrayado-modo", nv ? "1" : "0"); } catch {}
      return nv;
    });
    setAnclaSub(null);
  }, []);

  const handleTapSubrayado = useCallback((e) => {
    if (!subrayadoModo || !bodyRef.current) return;
    if (e.target.closest && e.target.closest("mark")) return; // deja que borrarSubrayado gestione el toque
    const offset = caretOffsetFromPoint(bodyRef.current, e.clientX, e.clientY);
    if (offset == null) return;
    if (!anclaSub) {
      setAnclaSub({ offset, x: e.clientX, y: e.clientY });
    } else {
      const inicio = Math.min(anclaSub.offset, offset);
      const fin = Math.max(anclaSub.offset, offset);
      setAnclaSub(null);
      if (fin > inicio) setPopup({ inicio, fin, x: e.clientX, y: e.clientY + 8 });
    }
  }, [subrayadoModo, anclaSub]);

  const borrarSubrayado = useCallback(async (e, id) => {
    e.stopPropagation();
    setSubrayados((prev) => prev.filter((m) => m.id !== id));
    const codigo = getCodigo();
    if (supabase && codigo) {
      await supabase.from("subrayados").delete().eq("id", id).eq("codigo", codigo);
    }
  }, []);

  const esMovil = typeof window !== "undefined" && window.innerWidth < 700;

  // Se invoca como función —{renderSidebar()}— y no como <Componente />: al estar
  // definida dentro del render, su identidad cambia en cada pasada y React
  // remontaría el subárbol entero, perdiendo el scroll de la lista al elegir tema.
  const renderSidebar = () => (
    <div style={{
      width: 280, flexShrink: 0, borderRight: `1px solid ${borde}`,
      background: bgCard, display: "flex", flexDirection: "column",
      height: "100%", overflow: "hidden",
    }}>
      <div style={{ padding: "12px 12px 8px", borderBottom: `1px solid ${borde}` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
          <span style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 1.5, color: C.red }}>
            {LISTA_TEMAS.length} TEMAS
          </span>
          <span style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 0.5, color: C.ok }}>
            {Object.values(leidos).filter(Boolean).length}/{LISTA_TEMAS.length} leídos
          </span>
        </div>
        <input
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar por número o título…"
          style={{
            width: "100%", fontFamily: SANS, fontSize: 13, padding: "7px 10px",
            border: `1.5px solid ${borde}`, borderRadius: 4, background: bg,
            color: tinta, boxSizing: "border-box",
          }}
        />
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "4px 0" }}>
        {temasFiltrados.map((t) => {
          const activo   = seleccionado?.codigo === t.codigo;
          const hayTexto = disponibles == null || disponibles.has(t.codigo);
          const leido    = !!leidos[t.codigo];
          return (
            <div key={t.codigo} style={{
              display: "flex", alignItems: "center",
              background: activo ? C.red : "transparent",
              borderLeft: activo ? "3px solid #7B0F1E" : "3px solid transparent",
            }}>
              <button
                onClick={(e) => { e.stopPropagation(); marcarLeido(t.codigo, !leido); }}
                title={leido ? "Marcar como no leído" : "Marcar como leído"}
                style={{
                  flexShrink: 0, width: 28, height: 34, border: "none", background: "transparent",
                  cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                  color: leido ? (activo ? "#fff" : C.ok) : (activo ? "rgba(255,255,255,0.45)" : tinta2),
                }}
              >
                <span style={{
                  width: 15, height: 15, borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center",
                  border: `1.5px solid ${leido ? "currentColor" : (activo ? "rgba(255,255,255,0.5)" : borde)}`,
                  background: leido ? "currentColor" : "transparent", fontSize: 10, lineHeight: 1,
                }}>
                  {leido && <span style={{ color: activo ? C.red : bgCard, fontWeight: 700 }}>✓</span>}
                </span>
              </button>
              <button onClick={() => cargarTema(t)}
                title={!hayTexto ? "Solo disponible en PDF" : undefined}
                style={{
                  flex: 1, display: "block", textAlign: "left", minWidth: 0,
                  padding: "9px 14px 9px 0", border: "none", cursor: "pointer", background: "transparent",
                  color: activo ? "#fff" : hayTexto ? tinta : tinta2,
                  opacity: hayTexto ? (leido && !activo ? 0.6 : 1) : 0.45,
                }}
              >
                <span style={{ fontFamily: MONO, fontSize: 10.5, fontWeight: 700, marginRight: 6, opacity: 0.75 }}>{t.codigo}</span>
                <span style={{ fontFamily: SANS, fontSize: 12.5, lineHeight: 1.4 }}>{t.titulo}</span>
                {!hayTexto && <span style={{ fontFamily: MONO, fontSize: 9, marginLeft: 6, opacity: 0.6 }}>PDF</span>}
              </button>
            </div>
          );
        })}
        {temasFiltrados.length === 0 && (
          <p style={{ fontFamily: SANS, fontSize: 13, color: tinta2, padding: "16px 14px" }}>Sin resultados.</p>
        )}
      </div>
    </div>
  );

  const alturaPanel = fullscreen ? "calc(100vh - 46px)" : "calc(100vh - 180px)";

  return (
    <div ref={raizRef} style={{ margin: fullscreen ? 0 : "0 -18px", background: bg, minHeight: "80vh" }}>
      {/* ── Controles ── */}
      <div style={{
        display: "flex", alignItems: "center", gap: 8, padding: "8px 14px",
        borderBottom: `1px solid ${borde}`, background: bgCard, flexWrap: "wrap",
      }}>
        <button onClick={() => esMovil ? setSidebarAbierto((v) => !v) : setSidebarVisible((v) => !v)}
          style={{ ...ctaGhost, padding: "6px 12px", fontSize: 12 }}
        >{esMovil ? "☰ Temas" : sidebarVisible ? "◧ Ocultar lista" : "☰ Mostrar lista"}</button>

        {seleccionado && (
          <span style={{ fontFamily: MONO, fontSize: 11, color: C.red, fontWeight: 700 }}>
            {seleccionado.codigo}
          </span>
        )}
        {seleccionado && (
          <button onClick={() => marcarLeido(seleccionado.codigo, !leidos[seleccionado.codigo])}
            style={{
              ...ctaGhost, padding: "5px 10px", fontSize: 11,
              ...(leidos[seleccionado.codigo] ? { color: C.ok, border: `1.5px solid ${C.ok}` } : null),
            }}
          >{leidos[seleccionado.codigo] ? "✓ Leído" : "Marcar leído"}</button>
        )}
        {seleccionado && toc.length > 0 && (
          <button onClick={() => setTocAbierto((v) => !v)}
            style={{ ...ctaGhost, padding: "5px 10px", fontSize: 11 }}
          >Índice</button>
        )}
        {seleccionado && (
          <button onClick={toggleSubrayadoModo}
            title="En móvil/tablet, la selección nativa a veces abre el menú de copiar en vez de subrayar: este modo lo evita"
            style={{
              ...ctaGhost, padding: "5px 10px", fontSize: 11,
              ...(subrayadoModo ? { color: C.amber, border: `1.5px solid ${C.amber}` } : null),
            }}
          >{subrayadoModo ? "✓ Modo subrayado" : "🖍 Subrayar"}</button>
        )}
        {subrayadoModo && (
          <span style={{ fontFamily: MONO, fontSize: 10, color: C.amber, background: "#FEF3C7", padding: "3px 8px", borderRadius: 12 }}>
            {anclaSub ? "Toca el final del pasaje" : "Toca el inicio del pasaje"}
          </span>
        )}
        {subrayados.length > 0 && (
          <span style={{ fontFamily: MONO, fontSize: 10, color: C.amber, background: "#FEF3C7", padding: "3px 8px", borderRadius: 12 }}>
            {subrayados.length} subrayado{subrayados.length !== 1 ? "s" : ""}
          </span>
        )}

        <div style={{ flex: 1 }} />

        <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
          <span style={{ fontFamily: MONO, fontSize: 10, color: tinta2 }}>A</span>
          {[13, 15, 17].map((sz) => (
            <button key={sz} onClick={() => persistFs(sz)} style={{
              fontFamily: MONO, fontSize: sz === 13 ? 10 : sz === 15 ? 12 : 14,
              padding: "3px 7px", border: `1.5px solid ${fontSize === sz ? tinta : borde}`,
              background: fontSize === sz ? tinta : "transparent",
              color: fontSize === sz ? bg : tinta2, borderRadius: 3, cursor: "pointer",
            }}>A</button>
          ))}
        </div>
        <button onClick={toggleFullscreen} title="Pantalla completa"
          style={{ ...ctaGhost, padding: "5px 10px", fontSize: 11 }}
        >{fullscreen ? "⤡ Salir" : "⤢ Pantalla completa"}</button>
      </div>

      {/* ── TOC dropdown ── */}
      {tocAbierto && toc.length > 0 && (
        <div style={{
          background: bgCard, borderBottom: `1px solid ${borde}`,
          padding: "10px 14px", maxHeight: 240, overflowY: "auto",
        }}>
          <div style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 1.5, color: C.red, marginBottom: 8 }}>
            ÍNDICE DE SECCIONES / ARTÍCULOS
          </div>
          <div style={{ columns: "2 200px", gap: 8 }}>
            {toc.map((item, i) => (
              <a key={i} href="#"
                onClick={(e) => {
                  e.preventDefault();
                  setTocAbierto(false);
                  const container = contenedorRef.current;
                  if (!container || !contenido) return;
                  const charPos = contenido.indexOf(item.texto.slice(0, 40));
                  if (charPos < 0) return;
                  const fraction = charPos / contenido.length;
                  container.scrollTop = fraction * (container.scrollHeight - container.clientHeight);
                }}
                style={{
                  display: "block", fontFamily: SANS, fontSize: 12, color: tinta,
                  textDecoration: "none", padding: "3px 0",
                  paddingLeft: item.tipo === "articulo" ? 14 : 0,
                  fontWeight: item.tipo === "cabMayor" ? 700 : 400,
                  borderBottom: `1px solid ${borde}`, marginBottom: 2,
                  whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                }}
              >
                {item.texto.length > 70 ? item.texto.slice(0, 70) + "…" : item.texto}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* ── Layout ── */}
      <div style={{ display: "flex", height: alturaPanel, overflow: "hidden" }}>
        <div style={{
          display: (esMovil ? sidebarAbierto : sidebarVisible) ? "flex" : "none",
          flexDirection: "column",
          position: esMovil ? "absolute" : "relative",
          zIndex: esMovil ? 20 : 1,
          height: esMovil ? alturaPanel : "100%",
          boxShadow: esMovil ? "4px 0 12px rgba(0,0,0,0.15)" : "none",
          width: 280, flexShrink: 0,
        }}>
          {renderSidebar()}
        </div>

        {/* Panel de lectura */}
        <div ref={contenedorRef} style={{ flex: 1, overflowY: "auto", padding: "24px 0" }}>
          {!seleccionado && (
            <div style={{ textAlign: "center", padding: "60px 24px", color: tinta2 }}>
              <div style={{ fontFamily: MONO, fontSize: 14, marginBottom: 10 }}>← Selecciona un tema</div>
              <div style={{ fontFamily: SANS, fontSize: 13 }}>
                {supabase ? "Los temas se cargan desde Supabase." : "⚠ Supabase no configurado."}
              </div>
            </div>
          )}

          {cargando && (
            <div style={{ textAlign: "center", padding: "60px 24px", color: tinta2, fontFamily: MONO, fontSize: 13 }}>
              Cargando {seleccionado?.codigo}…
            </div>
          )}

          {error && (
            <div style={{ maxWidth: 680, margin: "32px auto", padding: "0 24px" }}>
              <div style={{ background: C.redSoft, borderLeft: `4px solid ${C.red}`, padding: "14px 18px", borderRadius: 4 }}>
                <div style={{ fontFamily: MONO, fontSize: 11, color: C.red, marginBottom: 6 }}>ERROR</div>
                <p style={{ fontFamily: SANS, fontSize: 14, color: C.ink, margin: 0 }}>{error}</p>
              </div>
            </div>
          )}

          {contenido && !cargando && (
            <div style={{ maxWidth: fullscreen ? "min(1400px, 92vw)" : "70ch", margin: "0 auto", padding: "0 24px 48px" }}>
              <div style={{ marginBottom: 24 }}>
                <div style={{ fontFamily: MONO, fontSize: 10.5, letterSpacing: 1.5, color: C.red, marginBottom: 4 }}>
                  {seleccionado.codigo} · {formato === "A" ? "FORMATO ESTRUCTURADO" : formato === "B" ? "ARTICULADO LEGAL" : "TEXTO PLANO"}
                  {!getCodigo() && (
                    <span style={{ marginLeft: 10, color: C.amber }}>
                      · Sin código de sincronización — los subrayados no se guardarán
                    </span>
                  )}
                </div>
                <h1 style={{ fontFamily: SANS, fontSize: fontSize + 4, fontWeight: 800, color: tinta, margin: 0, lineHeight: 1.25 }}>
                  {seleccionado.titulo}
                </h1>
              </div>

              {/* Cuerpo: texto plano con subrayados como <mark> */}
              <div
                ref={bodyRef}
                onMouseUp={handleSeleccion}
                onTouchEnd={() => setTimeout(handleSeleccion, 200)}
                onClick={handleTapSubrayado}
                style={{
                  fontFamily: SANS, fontSize, lineHeight: 1.85, color: tinta,
                  whiteSpace: "pre-wrap", wordBreak: "break-word", cursor: subrayadoModo ? "crosshair" : "text",
                  ...(subrayadoModo
                    ? { userSelect: "none", WebkitUserSelect: "none", WebkitTouchCallout: "none" }
                    : { userSelect: "text", WebkitUserSelect: "text" }),
                }}
              >
                {segments.map((seg, i) =>
                  seg.markId ? (
                    <mark
                      key={i}
                      onClick={(e) => borrarSubrayado(e, seg.markId)}
                      title="Clic para borrar subrayado"
                      style={{
                        background: COLORES_SUB[seg.color] || COLORES_SUB.amarillo,
                        color: INK_FIJA, cursor: "pointer", borderRadius: 2,
                      }}
                    >{seg.text}</mark>
                  ) : (
                    <span key={i}>{seg.text}</span>
                  )
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Marcador del punto de inicio en modo subrayado táctil ── */}
      {anclaSub && (
        <div style={{
          position: "fixed", left: anclaSub.x, top: anclaSub.y,
          transform: "translate(-50%, -140%)", zIndex: 199, pointerEvents: "none",
          background: C.amber, color: INK_FIJA, fontFamily: MONO, fontWeight: 700,
          fontSize: 10, padding: "3px 7px", borderRadius: 6, whiteSpace: "nowrap",
        }}>
          inicio ↓
        </div>
      )}

      {/* ── Popup selector de color ── */}
      {popup && (
        <div ref={popupRef} style={{
          position: "fixed", left: popup.x, top: popup.y,
          transform: "translateX(-50%)", zIndex: 200,
          background: C.card, border: `1px solid ${C.hair}`,
          borderRadius: 10, boxShadow: "0 4px 20px rgba(0,0,0,0.18)",
          padding: "8px 12px", display: "flex", gap: 10, alignItems: "center",
        }}>
          {Object.entries(COLORES_SUB).map(([nombre, hex]) => (
            <button key={nombre} onClick={() => guardarSubrayado(nombre)}
              title={nombre.charAt(0).toUpperCase() + nombre.slice(1)}
              style={{
                width: 28, height: 28, borderRadius: "50%",
                background: hex, border: "2px solid rgba(0,0,0,0.15)",
                cursor: "pointer", flexShrink: 0,
              }}
            />
          ))}
          <button onClick={() => { setPopup(null); window.getSelection()?.removeAllRanges(); }}
            style={{
              fontFamily: MONO, fontSize: 14, color: C.ink2,
              background: "none", border: "none", cursor: "pointer", padding: "0 2px", lineHeight: 1,
            }}
          >✕</button>
        </div>
      )}
    </div>
  );
}

/* ---------- RESÚMENES ---------- */
// Repaso de 15 minutos (src/data/repasos.js): las reglas que más fallas y más caen, cada una con su
// trampa, y las tablas que más rinden. Va encima del resumen completo y lo abre el paso 1 de «Hoy toca».
function RepasoRapido({ codigo }) {
  const rep = REPASOS[codigo];
  if (!rep) return null;
  return (
    <Ficha codigo={`${codigo} · REPASO DE 15 MINUTOS`} titulo="Lo que más fallas y más cae">
      <p style={pSmall}>{rep.reglas.length} reglas, cada una con la trampa que ponen los exámenes, y {rep.tablas.length === 1 ? "una tabla" : `${rep.tablas.length} tablas`}. El resumen completo sigue debajo.</p>
      <ol style={{ listStyle: "none", padding: 0, margin: "12px 0 0" }}>
        {rep.reglas.map((x, i) => (
          <li key={i} style={{ padding: "11px 0", borderTop: `1px solid ${C.hair}` }}>
            <div style={{ fontFamily: MONO, fontSize: 10.5, fontWeight: 700, letterSpacing: 0.5, color: C.red, marginBottom: 4 }}>{i + 1} · {x.art}</div>
            <div style={{ fontFamily: SANS, fontSize: 14.5, lineHeight: 1.55, color: C.ink }}>{x.regla}</div>
            {x.trampa && (
              <div style={{ fontFamily: SANS, fontSize: 13, lineHeight: 1.5, color: C.ink2, marginTop: 6, paddingLeft: 10, borderLeft: `2px solid ${C.amber}` }}>
                <b style={{ color: C.amber }}>Trampa.</b> {x.trampa}
              </div>
            )}
          </li>
        ))}
      </ol>
      {rep.tablas.map((tabla, i) => (
        <div key={i} style={{ marginTop: 20, overflowX: "auto" }}>
          <div style={{ fontFamily: MONO, fontSize: 10.5, fontWeight: 700, color: C.slate, marginBottom: 7 }}>{tabla.titulo.toUpperCase()}</div>
          <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: SANS, fontSize: 12.5 }}>
            <thead>
              <tr>
                {tabla.columnas.map((col, j) => (
                  <th key={j} style={{ textAlign: "left", padding: "6px 8px", borderBottom: `2px solid ${C.ink}`, color: C.ink, fontFamily: MONO, fontSize: 10, letterSpacing: 0.4, verticalAlign: "bottom" }}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tabla.filas.map((fila, j) => (
                <tr key={j}>
                  {fila.map((celda, k) => (
                    <td key={k} style={{ padding: "6px 8px", borderBottom: `1px solid ${C.hair}`, verticalAlign: "top", lineHeight: 1.4, color: C.ink, fontWeight: k === 0 ? 600 : 400 }}>{celda}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </Ficha>
  );
}

function Resumenes({ state, persist, inicial = null }) {
  const disponibles = [...Object.keys(RESUMENES)].sort((a, b) => {
    if (esGeneral(a) !== esGeneral(b)) return esGeneral(a) ? -1 : 1;
    return temaNum(a) - temaNum(b);
  });
  const [sel, setSel] = useState(inicial && RESUMENES[inicial] ? inicial : disponibles[0] || null);
  // Índices de bloque abiertos. Se parte de todo plegado: así el tema entra de
  // una pantalla y se despliega solo lo que se va a repasar.
  const [abiertos, setAbiertos] = useState(() => new Set());
  const [clavesAbierto, setClavesAbierto] = useState(false);
  const notasPorTema = state.notasResumen || {};
  const [notasBorrador, setNotasBorrador] = useState(() => notasPorTema[sel] || "");
  const r = sel ? RESUMENES[sel] : null;
  const mem = r?.memorizacion || {};

  useEffect(() => {
    setNotasBorrador(notasPorTema[sel] || "");
  }, [sel, notasPorTema]);

  const guardarNotas = async (codigo = sel, texto = notasBorrador) => {
    if (!codigo) return;
    const nextNotas = { ...notasPorTema };
    const limpio = texto.trimEnd();
    if (limpio.trim()) nextNotas[codigo] = limpio;
    else delete nextNotas[codigo];
    await persist({ ...state, notasResumen: nextNotas });
  };

  const cambiarTema = (k) => {
    // Cambiar de tema nunca descarta una anotación que aún estaba en edición.
    if (sel && notasBorrador !== (notasPorTema[sel] || "")) guardarNotas();
    setSel(k);
    setAbiertos(new Set());
    setClavesAbierto(false);
  };
  const alternar = (i) => setAbiertos((prev) => {
    const n = new Set(prev);
    n.has(i) ? n.delete(i) : n.add(i);
    return n;
  });
  const bloquesVisibles = r?.bloques.filter((b) => b.incluir !== false) || [];
  const todoAbierto = r && abiertos.size === bloquesVisibles.length;

  const generales = disponibles.filter(esGeneral);
  const especificos = disponibles.filter((k) => !esGeneral(k));
 
  return (
    <div>
      <Ficha codigo="RESÚMENES" titulo="Repaso por tema">
        <p style={pSmall}>Resúmenes orientados a examen: datos, artículos, plazos y ubicación de cada concepto. Crecen igual que el banco de test. Disponibles ahora: {disponibles.length} tema(s).</p>
        <select
          value={sel || ""}
          onChange={(e) => cambiarTema(e.target.value)}
          style={{
            width: "100%", marginTop: 10, fontFamily: MONO, fontSize: 13,
            padding: "10px 12px", borderRadius: 4, cursor: "pointer",
            border: `1.5px solid ${C.hair}`, background: C.card, color: C.ink,
          }}
        >
          <optgroup label={`PARTE GENERAL (${generales.length})`}>
            {generales.map((k) => (
              <option key={k} value={k}>{k} · {temaTitulo(k).split("—")[0].trim()}</option>
            ))}
          </optgroup>
          <optgroup label={`PARTE ESPECÍFICA (${especificos.length})`}>
            {especificos.map((k) => (
              <option key={k} value={k}>{k} · {temaTitulo(k).split("—")[0].trim()}</option>
            ))}
          </optgroup>
        </select>
      </Ficha>

      {sel && <RepasoRapido codigo={sel} />}

      {r && (
        <Ficha codigo={`${sel} · ${esGeneral(sel) ? "GENERAL (solo test)" : "ESPECÍFICO"}`} titulo={temaTitulo(sel)}>
          <p style={{ ...p, fontStyle: "italic", color: C.ink2 }}>{r.intro}</p>

          <div style={{ margin: "18px 0", padding: "14px 16px", border: `1px solid ${C.hair}`, borderLeft: `3px solid ${C.amber}`, borderRadius: 4, background: C.card }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 7, flexWrap: "wrap" }}>
              <Label style={{ marginBottom: 0 }}>Mi cuaderno · {sel}</Label>
              <span style={{ fontFamily: MONO, fontSize: 10.5, color: notasBorrador === (notasPorTema[sel] || "") ? C.ok : C.amber }}>
                {notasBorrador === (notasPorTema[sel] || "") ? "guardado" : "cambios sin guardar"}
              </span>
            </div>
            <textarea
              value={notasBorrador}
              onChange={(e) => setNotasBorrador(e.target.value)}
              onBlur={() => {
                if (notasBorrador !== (notasPorTema[sel] || "")) guardarNotas();
              }}
              rows={4}
              placeholder="Escribe aquí tus propias líneas: E35: silencio = …&#10;E18: patio existente = …"
              style={{ width: "100%", boxSizing: "border-box", fontFamily: SANS, fontSize: 13.5, lineHeight: 1.55, padding: "10px 12px", resize: "vertical", borderRadius: 4, border: `1.5px solid ${C.hair}`, background: C.paper, color: C.ink }}
            />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginTop: 8, flexWrap: "wrap" }}>
              <span style={{ ...pSmall, margin: 0 }}>Se guarda con el botón, al salir del campo o al cambiar de tema.</span>
              <button className="cta" onClick={() => guardarNotas()} style={{ ...ctaGhost, padding: "6px 11px", fontSize: 11 }}>Guardar anotaciones</button>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 14, marginBottom: 4 }}>
            <span style={{ fontFamily: MONO, fontSize: 10.5, letterSpacing: 1, color: C.slate }}>
              {bloquesVisibles.length} BLOQUES
            </span>
            <div style={{ flex: 1 }} />
            <button
              onClick={() => setAbiertos(todoAbierto ? new Set() : new Set(bloquesVisibles.map((_, i) => i)))}
              style={{ ...ctaGhost, padding: "4px 10px", fontSize: 11 }}
            >{todoAbierto ? "Plegar todo" : "Abrir todo"}</button>
          </div>

          {bloquesVisibles.map((b, i) => {
            const abierto = abiertos.has(i);
            return (
              <div key={i} style={{ borderBottom: `1px solid ${C.hair}` }}>
                <button
                  onClick={() => alternar(i)}
                  aria-expanded={abierto}
                  style={{
                    display: "flex", alignItems: "center", gap: 10, width: "100%", textAlign: "left",
                    background: "transparent", border: "none", cursor: "pointer",
                    padding: "11px 2px", color: abierto ? C.red : C.slate,
                    fontFamily: MONO, fontSize: 11, letterSpacing: 1, fontWeight: 700,
                  }}
                >
                  <span style={{ flexShrink: 0, fontSize: 13, lineHeight: 1, width: 12 }}>{abierto ? "−" : "+"}</span>
                  <span style={{ flex: 1 }}>{b.h.toUpperCase()}</span>
                  <span style={{ flexShrink: 0, fontWeight: 500, opacity: 0.6 }}>{b.items.length + (b.items2?.length || 0)}</span>
                </button>
                {abierto && (
                  <div style={{ padding: "0 0 14px 22px" }}>
                    {b.nota && <p style={{ ...p, margin: "0 0 10px", fontSize: 14 }}>{b.nota}</p>}
                    {b.items.map((it, j) => (
                      <div key={j} style={{ display: "flex", gap: 8, marginBottom: 6 }}>
                        <span style={{ color: C.red, fontFamily: MONO, flexShrink: 0 }}>·</span>
                        <span style={{ ...p, margin: 0, fontSize: 14 }}>{it}</span>
                      </div>
                    ))}
                    {b.tablas?.map((tabla, tableIndex) => {
                      const [columnas = [], ...filas] = tabla.tabla || [];
                      return (
                        <div key={tableIndex} style={{ margin: "14px 0 16px", overflowX: "auto" }}>
                          {tabla.titulo && (
                            <div style={{ fontFamily: MONO, fontSize: 10.5, fontWeight: 700, color: C.slate, marginBottom: 7 }}>
                              {tabla.titulo.toUpperCase()}
                            </div>
                          )}
                          <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: SANS, fontSize: 13 }}>
                            <thead>
                              <tr>
                                {columnas.map((col, columnIndex) => (
                                  <th key={columnIndex} style={{
                                    textAlign: columnIndex === 0 ? "left" : "center",
                                    padding: "8px 10px",
                                    borderBottom: `2px solid ${C.ink}`,
                                    color: C.ink,
                                    fontFamily: MONO,
                                    fontSize: 10,
                                    letterSpacing: 0.5,
                                    whiteSpace: "nowrap"
                                  }}>{col}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {filas.map((fila, rowIndex) => (
                                <tr key={rowIndex}>
                                  {fila.map((celda, columnIndex) => (
                                    <td key={columnIndex} style={{
                                      padding: "8px 10px",
                                      borderBottom: `1px solid ${C.hair}`,
                                      textAlign: columnIndex === 0 ? "left" : "center",
                                      color: C.ink,
                                      fontWeight: columnIndex === 0 ? 600 : 400
                                    }}>{celda}</td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      );
                    })}
                    {b.items2?.map((it, j) => (
                      <div key={`extra-${j}`} style={{ display: "flex", gap: 8, marginBottom: 6 }}>
                        <span style={{ color: C.red, fontFamily: MONO, flexShrink: 0 }}>·</span>
                        <span style={{ ...p, margin: 0, fontSize: 14 }}>{it}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {r.claves?.length > 0 && (
            <div style={{ marginTop: 18, borderLeft: `3px solid ${C.red}`, background: C.redSoft }}>
              <button
                onClick={() => setClavesAbierto((v) => !v)}
                aria-expanded={clavesAbierto}
                style={{
                  display: "flex", alignItems: "center", gap: 10, width: "100%", textAlign: "left",
                  background: "transparent", border: "none", cursor: "pointer", padding: "10px 14px",
                  fontFamily: MONO, fontSize: 10.5, letterSpacing: 1, color: C.red, fontWeight: 700,
                }}
              >
                <span style={{ flexShrink: 0, fontSize: 13, lineHeight: 1, width: 12 }}>{clavesAbierto ? "−" : "+"}</span>
                <span style={{ flex: 1 }}>CLAVES QUE MÁS CAEN</span>
                <span style={{ flexShrink: 0, fontWeight: 500, opacity: 0.7 }}>{r.claves.length}</span>
              </button>
              {clavesAbierto && (
                <div style={{ padding: "0 14px 12px 36px" }}>
                  {r.claves.map((c, i) => <div key={i} style={{ ...pSmall, margin: "0 0 4px", color: C.ink }}>— {c}</div>)}
                </div>
              )}
            </div>
          )}

          {(mem.tablas?.length > 0 || mem.datos?.length > 0 || mem.excepciones?.length > 0) && (
  <div style={{ marginTop: 22 }}>
    
    <div style={{
      fontFamily: MONO,
      fontSize: 10.5,
      letterSpacing: 1,
      color: C.red,
      fontWeight: 700,
      marginBottom: 12
    }}>
      MEMORIZACIÓN
    </div>

    {mem.tablas?.map((tabla, i) => (
      <div key={i} style={{
        marginBottom: 20,
        overflowX: "auto"
      }}>
        <div style={{
          fontFamily: MONO,
          fontSize: 10.5,
          fontWeight: 700,
          color: C.slate,
          marginBottom: 7
        }}>
          {tabla.titulo?.toUpperCase()}
        </div>

        <table style={{
          width: "100%",
          borderCollapse: "collapse",
          fontFamily: SANS,
          fontSize: 13
        }}>
          <thead>
            <tr>
              {(tabla.columnas || []).map((col, j) => (
                <th key={j} style={{
                  textAlign: j === 0 ? "left" : "center",
                  padding: "8px 10px",
                  borderBottom: `2px solid ${C.ink}`,
                  color: C.ink,
                  fontFamily: MONO,
                  fontSize: 10,
                  letterSpacing: 0.5,
                  whiteSpace: "nowrap"
                }}>
                  {col}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {(tabla.filas || []).map((fila, j) => (
              <tr key={j}>
                {fila.map((celda, k) => (
                  <td key={k} style={{
                    padding: "8px 10px",
                    borderBottom: `1px solid ${C.hair}`,
                    textAlign: k === 0 ? "left" : "center",
                    color: C.ink,
                    fontWeight: k === 0 ? 600 : 400
                  }}>
                    {celda}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>

        {tabla.nota && (
          <div style={{
            marginTop: 7,
            fontFamily: SANS,
            fontSize: 12,
            lineHeight: 1.5,
            color: C.ink2
          }}>
            {tabla.nota}
          </div>
        )}
      </div>
    ))}

    {mem.datos?.length > 0 && (
      <div style={{ marginBottom: 20 }}>
        <div style={{
          fontFamily: MONO,
          fontSize: 10.5,
          fontWeight: 700,
          color: C.slate,
          marginBottom: 7
        }}>
          DATOS QUE APRENDER
        </div>

        <div style={{
          display: "grid",
          gap: 6
        }}>
          {mem.datos.map((dato, i) => (
            <div key={i} style={{
              padding: "8px 10px",
              background: C.card,
              borderLeft: `3px solid ${C.amber}`,
              fontFamily: MONO,
              fontSize: 11.5,
              lineHeight: 1.5,
              color: C.ink
            }}>
              {dato}
            </div>
          ))}
        </div>
      </div>
    )}

    {mem.excepciones?.length > 0 && (
      <div>
        <div style={{
          fontFamily: MONO,
          fontSize: 10.5,
          fontWeight: 700,
          color: C.slate,
          marginBottom: 7
        }}>
          EXCEPCIONES Y TRAMPAS
        </div>

        <div style={{
          display: "grid",
          gap: 6
        }}>
          {mem.excepciones.map((exc, i) => (
            <div key={i} style={{
              padding: "8px 10px",
              background: C.redSoft,
              borderLeft: `3px solid ${C.red}`,
              fontFamily: SANS,
              fontSize: 13,
              lineHeight: 1.5,
              color: C.ink
            }}>
              {exc}
            </div>
          ))}
        </div>
      </div>
    )}

  </div>
)}
        </Ficha>
      )}
    </div>
  );
}

/* ---------- TEST ---------- */
// Tanda en curso: se guarda en este navegador mientras se hace, para poder seguirla
// si se cierra la pestaña o se recarga la app. Se borra al terminarla o al descartarla.
const CLAVE_TANDA = "opo-tanda-en-curso";
const leerTanda = () => {
  try { const x = JSON.parse(localStorage.getItem(CLAVE_TANDA) || "null"); return x && Array.isArray(x.ids) && x.ids.length ? x : null; } catch { return null; }
};
const borrarTanda = () => { try { localStorage.removeItem(CLAVE_TANDA); } catch {} };
const contestadasTanda = (x) => (x.examen ? (x.answers || []).filter((a) => a !== null && a !== undefined).length : (x.hechas || []).filter(Boolean).length);

function Test({ state, persist, preset, clearPreset, abrirResumen }) {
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
  const [conSeguridad, setConSeguridad] = useState(esSabado || preset?.modo === "refuerzo");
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
  const vencidasHoy = useMemo(
    () => preguntasVencidas(ACTIVAS_REPASO, state.preguntas, state.falladas, Date.now(), (t) => REPARTO_PAMPLONA[t] || 0),
    [state.preguntas, state.falladas]
  );
  const elegirModo = (m, fecha) => {
    setModo(m);
    if (m === "pamplona") { setExamen(true); setTiempoExamen(100); setConSeguridad(true); }
    if (m === "pamplona") setPlanFecha(fecha !== undefined ? fecha : planPara("simulacro"));
    if (m === "hoy") setPlanFecha(fecha !== undefined ? fecha : planPara("bloque", bloqueSel));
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

// Sesión de hoy: los fallos que vuelven hoy (hasta el 60 % de la tanda) y preguntas del bloque
// del día, con más peso para lo no visto, lo fallado y los temas que más caen. Todo mezclado.
const vistasDe = (x) => Number(state.preguntas?.[x.id]?.vistas) || 0;
// Entre la original y sus variantes, la que menos veces ha salido (a igualdad, una variante).
const elegirVersion = (q) => {
  const vs = VARIANTES.get(q.id);
  return vs && vs.length ? [...vs, q].reduce((m, x) => (vistasDe(x) < vistasDe(m) ? x : m)) : q;
};
const seleccionHoy = () => {
  const cupo = Math.min(vencidasHoy.length, Math.round(numHoy * 0.6));
  const repaso = vencidasHoy.slice(0, cupo).map(elegirVersion);
  const usados = new Set(repaso.flatMap((q) => [q.id, q.variante_de].filter(Boolean)));
  const delBloque = TODAS_ACTIVAS.filter((q) => bloque.temas.includes(q.tema) && !q.variante_de && !usados.has(q.id));
  const nuevas = seleccionarAdaptativas(delBloque, state.preguntas, state.falladas, numHoy - repaso.length,
    (t) => 0.5 + (REPARTO_PAMPLONA[t] || 0) / 4);
  return intercalar([...repaso, ...nuevas]);
};

// Refuerzo: 15 preguntas de los temas que más puntos quitan (temasRefuerzo). Cada tema tiene un cupo
// proporcional a lo que quita (mínimo 2); hasta la mitad del cupo son fallos pendientes de ese tema y el
// resto se elige como en las demás tandas (lo no visto y lo fallado antes). De cada fallo sale la versión
// que menos has visto (la original o una variante).
const refuerzo = useMemo(() => temasRefuerzo(state.temas), [state.temas]);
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
// sin inflarlo, se eligen primero las que no has visto; van mezcladas.
const seleccionPamplona = () => {
  const historial = state.preguntas || {};
  const elegir = (lista, n) => shuffle(lista)
    .map((q) => ({ q, vista: (historial[q.id]?.vistas || 0) > 0 ? 1 : 0 }))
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

  // Paso 3 desde Inicio: repetir los fallos (y blancos) de una sesión ya guardada, por su fecha.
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
  // Paso 3 del día: al acabar de repetir los fallos de la sesión de hoy, queda marcado en state.diario.
  useEffect(() => {
    if (fase !== "repite" || cola.length || !rondaRep.total || modo !== "hoy" || !planFecha) return;
    const d = (state.diario || {})[planFecha] || {};
    if (d.repetidos) return;
    persist({ ...state, diario: recortarDiario({ ...(state.diario || {}), [planFecha]: { ...d, repetidos: true } }) });
  }, [fase, cola.length]);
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
    // Sesión de hoy sin fallos ni blancos: el paso 3 (repetir los fallos) queda hecho.
    if (modo === "hoy" && planFecha && !(f + b)) next.diario = recortarDiario({ ...(state.diario || {}), [planFecha]: { ...((state.diario || {})[planFecha] || {}), repetidos: true } });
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
          <Chip on={modo === "hoy"} onClick={() => elegirModo("hoy")}>Sesión de hoy{vencidasHoy.length ? ` (${vencidasHoy.length} fallos vuelven hoy)` : ""}</Chip>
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
              Entran los fallos que vuelven hoy ({vencidasHoy.length}; como mucho, el 60 % de la sesión) y preguntas de {bloque.titulo} ({bloque.detalle}), unas {pesoBloque(bloque)} de 100 en el examen, eligiendo antes las que no has visto y las que fallas, con más peso para los temas que más caen. Todo va mezclado, sin muchas seguidas del mismo bloque.
            </p>
          </div>
        )}

        {modo === "pamplona" && (
          <div style={{ border: `1px solid ${C.hair}`, borderRadius: 6, padding: 14, marginBottom: 16, background: C.paper }}>
            <Label>Simulacro con el reparto de Pamplona</Label>
            <p style={{ ...pSmall, margin: 0 }}>{planFecha && planFecha !== hoyIso ? `Recuperas el simulacro del ${nombrePlan(planFecha)}. ` : ""}100 preguntas repartidas por tema según el examen estimado de Pamplona (por ejemplo, 10 de E29 y 4 de E53). Se eligen antes las que no has visto, de exámenes reales y del banco, y van mezcladas, sin muchas seguidas del mismo bloque. Lo recomendado: cronometrado a 100 minutos y marcando la seguridad de cada respuesta.</p>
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
            <p style={{ ...pSmall, margin: 0 }}>{cur.exp}</p>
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
          <p style={p}>{rondaRep.intentos === rondaRep.total ? "Todos a la primera." : `Te ha costado ${rondaRep.intentos} intentos.`} Volverán mañana en la sesión de hoy y después, espaciados, hasta que queden superados.</p>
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
            <p style={{ ...pSmall, margin: 0 }}>{qr.exp}</p>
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
          const enCola = (i) => entraEnRepaso(pool[i].tema);
          const fallosCola = rs.filter((r, i) => !r.ok && enCola(i)).length;
          const fuera = rs.filter((r, i) => !r.ok && !enCola(i)).length;
          const suertes = rs.filter((r, i) => r.ok && conf[i] === "ciegas" && enCola(i)).length;
          if (!(fallosCola + suertes + fuera)) return null;
          const txtFallos = fallosCola === 1 ? "El fallo o blanco" : `Los ${fallosCola} fallos y blancos`;
          const txtSuerte = suertes === 1 ? `${fallosCola ? "y el" : "El"} acierto que marcaste a ciegas` : `${fallosCola ? "y los" : "Los"} ${suertes} aciertos que marcaste a ciegas`;
          const partes = [fallosCola ? txtFallos : "", suertes ? txtSuerte : ""].filter(Boolean).join(" ");
          const unoSolo = fallosCola + suertes === 1;
          const notaFuera = fuera ? ` ${fuera === 1 ? "Un fallo es" : `${fuera} fallos son`} de temas que no tienen preguntas en el reparto estimado: no ${fuera === 1 ? "entra" : "entran"} en el repaso, pero te ${fuera === 1 ? "saldrá" : "saldrán"} en las sesiones de su bloque.` : "";
          return <p style={{ ...pSmall, marginBottom: 14 }}>{partes ? `${partes} ${unoSolo ? "vuelve" : "vuelven"} mañana en la sesión de hoy. Cada vez que ${unoSolo ? "la aciertes cuando le toque" : "los aciertes cuando les toque"}, también marcando dudo, se espacian más: 3, 7, 14 y 30 días. ${modo === "hoy" ? "Ahora toca el paso 3: repetirlos hasta acertarlos, leyendo la explicación. Después, lo que los fija es recordarlos esos días, cuando ya se te empiezan a olvidar." : "No hace falta repetirlos ahora: lo que los fija es recordarlos esos días, cuando ya se te empiezan a olvidar."}` : ""}{notaFuera}</p>;
        })()}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {modo !== "hoy" && <button className="cta" style={ctaPrimary} onClick={() => setFase("config")}>Otra tanda</button>}
          {f + b > 0 && <button className="cta" style={modo === "hoy" ? ctaPrimary : ctaGhost} onClick={() => {
            const falladas = pool.filter((q, i) => !rs[i].ok).map((q) => ({ ...q, _order: ordenOpciones(q) }));
            setCola(shuffle(falladas)); setSelRep(null); setShownRep(false); setRondaRep({ total: falladas.length, intentos: 0 }); setFase("repite");
          }}>{modo === "hoy" ? `Paso 3 · Repetir los ${f + b} fallos →` : `Repetir los ${f + b} fallos ahora (opcional)`}</button>}
          {modo === "hoy" && <button className="cta" style={ctaGhost} onClick={() => setFase("config")}>Otra tanda</button>}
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

/* ---------- SUPUESTOS ---------- */
const BLOQUES_SUP = [
  { id: "licencia",         label: "Licencia / Disciplina" },
  { id: "ruina_disciplina", label: "Ruina / Disciplina" },
  { id: "cte_si_sua",       label: "CTE – SI / SUA" },
  { id: "valoraciones",     label: "Valoraciones" },
  { id: "croquis",          label: "Croquis / Proyecto" },
  { id: "mixto",            label: "Mixto" },
];
const CRIT_META = [
  { id: "estructura", label: "Estructura del informe" },
  { id: "normativa",  label: "Normativa citada" },
  { id: "calculo",    label: "Cálculo justificado" },
  { id: "croquis",    label: "Croquis / Expr. gráfica" },
  { id: "conclusion", label: "Conclusión unívoca" },
];
function calcPesos(sup) {
  const raw = sup.pesos || {};
  const activos = CRIT_META.filter((c) => raw[c.id] != null);
  if (!activos.length) return Object.fromEntries(CRIT_META.map((c) => [c.id, 14]));
  const suma = activos.reduce((s, c) => s + raw[c.id], 0);
  if (!suma) return Object.fromEntries(activos.map((c) => [c.id, Math.round(70 / activos.length)]));
  return Object.fromEntries(activos.map((c) => [c.id, Math.round((raw[c.id] / suma) * 70 * 10) / 10]));
}

function Supuestos({ state, persist }) {
  const [fase, setFase] = useState("lista");
  const [sup, setSup] = useState(null);
  const [filtroBloque, setFiltroBloque] = useState("todos");
  const [filtroDif, setFiltroDif] = useState(0);
  const [intentos, setIntentos] = useState([]);
  const [verHistorial, setVerHistorial] = useState(false);

  // Cronómetro
  const [seg, setSeg] = useState(0);
  const [corriendo, setCorriendo] = useState(false);
  const [tiempoObj, setTiempoObj] = useState(0);
  const timerRef = useRef(null);

  // Autocorrección Fase 1
  const [notaGlobal, setNotaGlobal] = useState(null);
  const [notasLibres, setNotasLibres] = useState("");
  const [guardado, setGuardado] = useState(false);
  const [errorGuardado, setErrorGuardado] = useState(null);

  const cargarIntentos = useCallback(async () => {
    const codigo = getCodigo();
    if (!supabase || !codigo) return;
    const { data } = await supabase
      .from("intentos_supuesto")
      .select("id, supuesto_id, fecha, minutos_empleados, autonota, notas_autocorreccion, rubrica, created_at")
      .eq("codigo", codigo)
      .order("created_at", { ascending: false });
    if (data) setIntentos(data);
  }, []);

  useEffect(() => { cargarIntentos(); }, [cargarIntentos]);

  useEffect(() => {
    if (corriendo) timerRef.current = setInterval(() => setSeg((s) => s + 1), 1000);
    else clearInterval(timerRef.current);
    return () => clearInterval(timerRef.current);
  }, [corriendo]);

  const abrirSupuesto = (s) => {
    setSup(s); setSeg(0); setCorriendo(false);
    setTiempoObj(s.tiempo_estimado_min);
    setNotaGlobal(null); setNotasLibres(""); setGuardado(false); setErrorGuardado(null);
    setFase("sesion");
  };

  const volverALista = () => {
    setCorriendo(false); clearInterval(timerRef.current);
    setSup(null); setFase("lista");
  };

  const guardarIntento = async () => {
    const codigo = getCodigo();
    const intento = {
      supuesto_id: sup.id,
      codigo: codigo || "anon",
      fecha: new Date().toISOString(),
      minutos_empleados: Math.round(seg / 60),
      autonota: notaGlobal,
      notas_autocorreccion: notasLibres || null,
      rubrica: null,
    };
    const guardarLocal = async () => {
      const prev = state.supuestos[sup.id]?.intentos || [];
      await persist({ ...state, supuestos: { ...state.supuestos, [sup.id]: { intentos: [...prev, intento] } } });
    };

    setErrorGuardado(null);
    if (supabase && codigo) {
      const { error } = await supabase.from("intentos_supuesto").insert(intento);
      if (error) {
        // El trabajo del opositor no puede desaparecer por un fallo de red o
        // una tabla de Supabase aún no creada: se conserva localmente.
        await guardarLocal();
        setErrorGuardado("No se ha podido sincronizar el intento; queda guardado en este dispositivo.");
      } else {
        await cargarIntentos();
      }
    } else {
      await guardarLocal();
    }
    setGuardado(true);
  };

  // ── LISTA ──
  if (fase === "lista" && !verHistorial) {
    const filtrados = SUPUESTOS.filter((s) =>
      (filtroBloque === "todos" || s.bloque === filtroBloque) &&
      (filtroDif === 0 || s.dificultad === filtroDif)
    );
    return (
      <div>
        <Ficha codigo="2ª PRUEBA · SUPUESTOS" titulo="Resolver supuestos teórico-prácticos">
          <p style={p}>Por escrito, a mano, sin textos, con material de dibujo (escalímetro, escuadra, cartabón). Vale <b>70 puntos</b> y decide la plaza. La app cronometra y autocorrige; el examen lo resuelves en papel.</p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
            <select value={filtroBloque} onChange={(e) => setFiltroBloque(e.target.value)} style={selectStyle}>
              <option value="todos">Todos los bloques</option>
              {BLOQUES_SUP.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
            </select>
            <select value={filtroDif} onChange={(e) => setFiltroDif(+e.target.value)} style={selectStyle}>
              <option value={0}>Toda dificultad</option>
              <option value={1}>★ Básico</option>
              <option value={2}>★★ Medio</option>
              <option value={3}>★★★ Avanzado</option>
            </select>
            <button className="cta" style={ctaGhost} onClick={() => setVerHistorial(true)}>Historial</button>
          </div>
        </Ficha>
        <div style={{ display: "grid", gap: 10 }}>
          {filtrados.length === 0 && <p style={{ ...pSmall, padding: "14px 0" }}>Ningún supuesto coincide con los filtros.</p>}
          {filtrados.map((s) => {
            const mis = intentos.filter((i) => i.supuesto_id === s.id);
            const ultimo = mis[0];
            const bMeta = BLOQUES_SUP.find((b) => b.id === s.bloque);
            return (
              <button key={s.id} onClick={() => abrirSupuesto(s)} className="opt"
                style={{ textAlign: "left", border: `1px solid ${C.hair}`, background: C.card, borderRadius: 6, padding: "14px 16px", cursor: "pointer" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
                  <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                    <span style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 0.5, color: "#fff", background: C.slate, borderRadius: 3, padding: "2px 7px", fontWeight: 700 }}>{bMeta?.label || s.bloque}</span>
                    <span style={{ fontFamily: MONO, fontSize: 11, color: C.amber }}>{"★".repeat(s.dificultad)}{"☆".repeat(3 - s.dificultad)}</span>
                    <span style={{ fontFamily: MONO, fontSize: 10.5, color: C.ink2 }}>~{s.tiempo_estimado_min} min</span>
                  </div>
                  {mis.length > 0 && (
                    <span style={{ fontFamily: MONO, fontSize: 10.5, color: C.ok }}>
                      {mis.length} intento{mis.length > 1 ? "s" : ""} · última nota {ultimo.autonota ?? "—"}/70
                    </span>
                  )}
                </div>
                <div style={{ fontFamily: SANS, fontSize: 16, fontWeight: 700, color: C.ink, marginBottom: 4 }}>{s.titulo}</div>
                <div style={{ fontFamily: MONO, fontSize: 10.5, color: C.ink2 }}>{s.temas.join(" · ")} · {s.fuente}</div>
                {mis.length === 0 && <div style={{ fontFamily: MONO, fontSize: 10.5, color: C.ink2, marginTop: 4 }}>Sin practicar</div>}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // ── HISTORIAL ──
  if (verHistorial) {
    const locales = Object.entries(state.supuestos || {}).flatMap(([sid, v]) =>
      Array.isArray(v?.intentos) ? v.intentos : []
    );
    const todos = intentos.length ? intentos : locales;
    const porBloque = BLOQUES_SUP.map((b) => {
      const mis = todos.filter((i) => SUPUESTOS.find((s) => s.id === i.supuesto_id)?.bloque === b.id);
      const conNota = mis.filter((i) => i.autonota != null);
      return { ...b, n: mis.length, media: conNota.length ? Math.round(conNota.reduce((s, i) => s + i.autonota, 0) / conNota.length) : null };
    }).filter((b) => b.n > 0);
    return (
      <div>
        <button className="cta" style={{ ...ctaGhost, marginBottom: 14 }} onClick={() => setVerHistorial(false)}>← Volver al listado</button>
        <Ficha codigo="HISTORIAL · SUPUESTOS" titulo="Resumen por bloque">
          {porBloque.length === 0 ? (
            <p style={p}>Sin intentos registrados aún. Completa algún supuesto primero.</p>
          ) : (
            <div style={{ display: "grid", gap: 10 }}>
              {porBloque.map((b) => (
                <div key={b.id} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ fontFamily: SANS, fontSize: 13, color: C.ink, flex: 1 }}>{b.label}</div>
                  <div style={{ fontFamily: MONO, fontSize: 11, color: C.ink2 }}>{b.n} intento{b.n > 1 ? "s" : ""}</div>
                  <div style={{ fontFamily: MONO, fontSize: 14, fontWeight: 700, color: b.media != null ? (b.media >= 50 ? C.ok : b.media >= 35 ? C.amber : C.red) : C.ink2 }}>
                    {b.media != null ? `${b.media}/70` : "—"}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Ficha>
        <Ficha codigo="TODOS LOS INTENTOS" titulo="Historial completo">
          {todos.length === 0 ? <p style={p}>Sin intentos.</p> : (
            <div style={{ display: "grid", gap: 0 }}>
              {todos.slice(0, 30).map((intento, i) => {
                const s = SUPUESTOS.find((s) => s.id === intento.supuesto_id);
                const nota = intento.autonota;
                return (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 0", borderBottom: `1px solid ${C.hair}` }}>
                    <div>
                      <div style={{ fontFamily: SANS, fontSize: 13, fontWeight: 600, color: C.ink }}>{s?.titulo || intento.supuesto_id}</div>
                      <div style={{ fontFamily: MONO, fontSize: 10.5, color: C.ink2 }}>
                        {new Date(intento.fecha || intento.created_at).toLocaleDateString("es-ES", { day: "2-digit", month: "2-digit", year: "2-digit" })} · {intento.minutos_empleados ?? "?"} min
                      </div>
                    </div>
                    <div style={{ fontFamily: MONO, fontSize: 15, fontWeight: 700, flexShrink: 0, color: nota != null ? (nota >= 50 ? C.ok : nota >= 35 ? C.amber : C.red) : C.ink2 }}>
                      {nota ?? "—"}/70
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Ficha>
      </div>
    );
  }

  // ── SESIÓN ──
  if (fase === "sesion" && sup) {
    const superado = tiempoObj > 0 && seg > tiempoObj * 60;
    return (
      <div>
        <button className="cta" style={{ ...ctaGhost, marginBottom: 14 }} onClick={volverALista}>← Volver al listado</button>
        <Ficha codigo={`SUPUESTO · ${BLOQUES_SUP.find((b) => b.id === sup.bloque)?.label || sup.bloque}`} titulo={sup.titulo}>
          {/* Cronómetro grande */}
          <div style={{ textAlign: "center", padding: "28px 16px 22px", background: superado ? C.redSoft : C.hairA, borderRadius: 8, marginBottom: 20, border: `1.5px solid ${superado ? C.red : C.hair}` }}>
            <div style={{ fontFamily: MONO, fontSize: 60, fontWeight: 700, letterSpacing: 3, color: superado ? C.red : C.ink, lineHeight: 1 }}>
              {fmtTime(seg)}
            </div>
            <div style={{ fontFamily: MONO, fontSize: 11, letterSpacing: 0.5, color: superado ? C.red : C.ink2, marginTop: 8 }}>
              {superado ? "⚠ TIEMPO OBJETIVO SUPERADO" : tiempoObj > 0 ? `objetivo: ${String(tiempoObj).padStart(2, "0")}:00` : "sin objetivo fijado"}
            </div>
          </div>
          {/* Controles */}
          <div style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "center", flexWrap: "wrap", marginBottom: 22 }}>
            <button className="cta" style={corriendo ? ctaPrimary : ctaGhost} onClick={() => setCorriendo((c) => !c)}>
              {corriendo ? "Pausar" : seg === 0 ? "Iniciar reloj" : "Continuar"}
            </button>
            <button className="cta" style={ctaGhost} onClick={() => { setSeg(0); setCorriendo(false); }}>Reset</button>
            <div style={{ display: "flex", alignItems: "center", gap: 6, border: `1.5px solid ${C.hair}`, borderRadius: 4, padding: "5px 10px", background: C.card }}>
              <span style={{ fontFamily: MONO, fontSize: 11, color: C.ink2 }}>Objetivo:</span>
              <input type="number" value={tiempoObj} min={0} max={240}
                onChange={(e) => setTiempoObj(Math.max(0, +e.target.value))}
                style={{ fontFamily: MONO, fontSize: 13, width: 46, border: "none", outline: "none", background: "transparent", textAlign: "center", color: C.ink }} />
              <span style={{ fontFamily: MONO, fontSize: 11, color: C.ink2 }}>min</span>
            </div>
          </div>
          {/* Enunciado */}
          <Label>Enunciado del supuesto</Label>
          <div style={{ whiteSpace: "pre-wrap", fontFamily: SANS, fontSize: 14.5, lineHeight: 1.7, color: C.ink, background: C.card, border: `1px solid ${C.hair}`, padding: "16px 18px", borderRadius: 6, marginBottom: 12 }}>
            {sup.enunciado}
          </div>
          <p style={{ ...pSmall, fontStyle: "italic" }}>Resuelve en papel. Cuando termines, pulsa el botón de abajo para registrar el tiempo y autocorregir.</p>
        </Ficha>
        <button className="cta"
          style={{ ...ctaPrimary, width: "100%", padding: "16px 20px", fontSize: 15, letterSpacing: 0.5 }}
          disabled={seg < 60}
          onClick={() => { setCorriendo(false); setFase("autocorreccion"); }}>
          {seg < 60 ? `Inicia el reloj para habilitar (${seg}s)` : "TERMINAR Y AUTOCORREGIR"}
        </button>
        {seg < 60 && <p style={{ ...pSmall, textAlign: "center", marginTop: 8 }}>El botón se activa al minuto de reloj corrido.</p>}
      </div>
    );
  }

  // ── AUTOCORRECCIÓN (Fase 1: nota global; Fase 2 añadirá rúbrica por criterio) ──
  if (fase === "autocorreccion" && sup) {
    return (
      <div>
        <Ficha codigo={`AUTOCORRECCIÓN · ${BLOQUES_SUP.find((b) => b.id === sup.bloque)?.label || sup.bloque}`} titulo={sup.titulo}>
          <Label>Guión de corrección del tribunal</Label>
          <div style={{ whiteSpace: "pre-wrap", fontFamily: SANS, fontSize: 13.5, lineHeight: 1.65, color: C.ink, borderLeft: `3px solid ${C.ok}`, padding: "12px 16px", background: C.okSoft, borderRadius: "0 4px 4px 0", marginBottom: 20 }}>
            {sup.guion}
          </div>
          <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 20, background: C.card, border: `1px solid ${C.hair}`, borderRadius: 6, padding: "12px 16px" }}>
            <div style={{ fontFamily: MONO, fontSize: 10.5, color: C.ink2, textTransform: "uppercase", letterSpacing: 1 }}>Tiempo empleado</div>
            <div style={{ fontFamily: MONO, fontSize: 26, fontWeight: 700, color: C.ink }}>{fmtTime(seg)}</div>
            <div style={{ fontFamily: MONO, fontSize: 11, color: C.ink2 }}>({Math.round(seg / 60)} min)</div>
          </div>
          <Label>Puntuación estimada (sobre 70)</Label>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 18 }}>
            {[0, 10, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70].map((n) => (
              <Chip key={n} on={notaGlobal === n} onClick={() => !guardado && setNotaGlobal(n)} disabled={guardado}>{n}</Chip>
            ))}
          </div>
          <Label>Notas de autocorrección (qué faltó, qué sobró…)</Label>
          <textarea value={notasLibres} onChange={(e) => !guardado && setNotasLibres(e.target.value)} disabled={guardado} rows={4}
            placeholder="Ej.: Olvidé citar el art. 192 LFOTU · El croquis no estaba acotado · La conclusión era ambigua…"
            style={{ width: "100%", fontFamily: SANS, fontSize: 13.5, lineHeight: 1.55, padding: 12, borderRadius: 4, border: `1.5px solid ${C.hair}`, background: guardado ? C.paper : C.card, color: C.ink, resize: "vertical", boxSizing: "border-box" }} />
          {!guardado ? (
            <button className="cta" style={{ ...ctaPrimary, marginTop: 14 }} disabled={notaGlobal === null} onClick={guardarIntento}>
              Guardar intento
            </button>
          ) : (
            <div style={{ marginTop: 14, display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
              <span style={{ fontFamily: MONO, fontSize: 12, color: C.ok }}>✓ Guardado — {notaGlobal}/70 · {Math.round(seg / 60)} min</span>
              <button className="cta" style={ctaGhost} onClick={volverALista}>Volver al listado</button>
            </div>
          )}
          {errorGuardado && <p style={{ ...pSmall, color: C.red, marginTop: 10 }}>{errorGuardado}</p>}
        </Ficha>
      </div>
    );
  }

  return null;
}

/* ---------- PROGRESO ---------- */
/* ---------- EVOLUCIÓN ----------
   Acierto por día (todas las tandas de ese día juntas) y nota sobre 30 de los simulacros
   (tandas cronometradas de 50 preguntas o más). La nota de hoy es la del último simulacro;
   debajo, una estimación con tus datos de cada tema ponderados por el reparto de Pamplona. */
const nota30 = (s) => (s.n ? Math.max(0, (((s.aciertos || 0) - (s.fallos || 0) / 3) / s.n) * 30) : 0);
const fechaCorta = (iso) => `${Number(iso.slice(8, 10))}/${Number(iso.slice(5, 7))}`;

function LineaEvolucion({ puntos, max, refs = [], formato, color }) {
  // puntos: [{ etiqueta, valor }] en orden; max: tope del eje; refs: [{ valor, texto }]
  const W = 480, H = 180, x0 = 60, x1 = W - 58, y0 = 22, y1 = H - 32;
  const X = (i) => (puntos.length < 2 ? (x0 + x1) / 2 : x0 + (i * (x1 - x0)) / (puntos.length - 1));
  const Y = (v) => y1 - (Math.max(0, Math.min(max, v)) / max) * (y1 - y0);
  const ultimo = puntos[puntos.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", maxWidth: 600, height: "auto", display: "block" }} role="img">
      {[0, max / 2, max].map((v) => (
        <g key={v}>
          <line x1={x0} x2={x1} y1={Y(v)} y2={Y(v)} style={{ stroke: C.hair }} strokeWidth="1" />
          <text x={x0 - 8} y={Y(v) + 4} textAnchor="end" style={{ fill: C.ink2, fontFamily: MONO, fontSize: 14 }}>{formato(v)}</text>
        </g>
      ))}
      {refs.map((r) => (
        <g key={r.texto}>
          <line x1={x0} x2={x1} y1={Y(r.valor)} y2={Y(r.valor)} style={{ stroke: C.ink2 }} strokeWidth="1" strokeDasharray="4 4" />
          <text x={x1 + 6} y={Y(r.valor) + 4} style={{ fill: C.ink2, fontFamily: MONO, fontSize: 14 }}>{r.texto}</text>
        </g>
      ))}
      {puntos.length > 1 && <polyline points={puntos.map((pt, i) => `${X(i)},${Y(pt.valor)}`).join(" ")} style={{ fill: "none", stroke: color }} strokeWidth="2" />}
      {puntos.map((pt, i) => (
        <circle key={i} cx={X(i)} cy={Y(pt.valor)} r={i === puntos.length - 1 ? 4.5 : 3} style={{ fill: color }}>
          <title>{`${pt.etiqueta}: ${formato(pt.valor)}`}</title>
        </circle>
      ))}
      {ultimo && <text x={X(puntos.length - 1)} y={Y(ultimo.valor) - 10} textAnchor="middle" style={{ fill: C.ink, fontFamily: MONO, fontSize: 15, fontWeight: 700 }}>{formato(ultimo.valor)}</text>}
      {puntos.length > 0 && <text x={X(0)} y={H - 8} textAnchor="start" style={{ fill: C.ink2, fontFamily: MONO, fontSize: 14 }}>{puntos[0].etiqueta}</text>}
      {puntos.length > 1 && <text x={X(puntos.length - 1)} y={H - 8} textAnchor="end" style={{ fill: C.ink2, fontFamily: MONO, fontSize: 14 }}>{ultimo.etiqueta}</text>}
    </svg>
  );
}

// Acierto en las preguntas de exámenes reales (id R-…) frente a las del banco de la app.
// Cuenta cada vez que ha salido una pregunta, también las repetidas.
const realesFrenteApp = (preguntas = {}) => {
  const r = { reales: { v: 0, a: 0, f: 0 }, app: { v: 0, a: 0, f: 0 } };
  for (const [id, h] of Object.entries(preguntas)) {
    const g = id.startsWith("R-") ? r.reales : r.app;
    g.v += h.vistas || 0; g.a += h.aciertos || 0; g.f += h.fallos || 0;
  }
  return r;
};
const pctDe = (g) => (g.v ? Math.round((g.a / g.v) * 100) : null);

function Evolucion({ state }) {
  const ses = (state.sesiones || []).filter((s) => s.n > 0);
  if (!ses.length) return null;
  const rf = realesFrenteApp(state.preguntas);
  const porDia = new Map();
  for (const s of ses) {
    const d = isoLocal(new Date(s.fecha));
    const a = porDia.get(d) || { d, n: 0, aciertos: 0, fallos: 0, blancos: 0 };
    a.n += s.n; a.aciertos += s.aciertos || 0; a.fallos += s.fallos || 0; a.blancos += s.blancos || 0;
    porDia.set(d, a);
  }
  const dias = [...porDia.values()].sort((x, y) => (x.d < y.d ? -1 : 1)).slice(-30);
  const sims = ses.filter((s) => s.examen && s.n >= 50).slice(-12);
  const ultimoSim = sims[sims.length - 1];
  // Estimación con el reparto: netas por pregunta de cada tema (aciertos − fallos/3 entre contestadas)
  // por las preguntas que caen de ese tema; los temas con menos de 5 contestadas usan tu media.
  const tot = Object.values(state.temas || {}).reduce((a, t) => ({ v: a.v + (t.vistas || 0), a: a.a + (t.aciertos || 0), f: a.f + (t.fallos || 0) }), { v: 0, a: 0, f: 0 });
  const media = tot.v ? (tot.a - tot.f / 3) / tot.v : 0;
  const netasEst = Object.entries(REPARTO_PAMPLONA).reduce((sum, [t, w]) => {
    const st = (state.temas || {})[t];
    const r = st && st.vistas >= 5 ? ((st.aciertos || 0) - (st.fallos || 0) / 3) / st.vistas : media;
    return sum + w * r;
  }, 0);
  const notaEst = Math.max(0, (netasEst / 100) * 30);
  const hoy = dias[dias.length - 1];
  const pct = (d) => (d.n ? (d.aciertos / d.n) * 100 : 0);
  return (
    <Ficha codigo="EVOLUCIÓN" titulo="Cómo vas">
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(130px,1fr))", gap: 12, marginBottom: 12 }}>
        <Stat n={ultimoSim ? `${fmtNum(nota30(ultimoSim), 2)}/30` : "—"} label="nota si fuera hoy (último simulacro)" accent={ultimoSim && nota30(ultimoSim) >= 15 ? C.ok : C.red} />
        <Stat n={`${fmtNum(notaEst, 2)}/30`} label="estimación con todos tus temas" accent={notaEst >= 15 ? C.ok : C.red} />
        <Stat n={`${Math.round(pct(hoy))} %`} label={`acierto el ${fechaCorta(hoy.d)} (${hoy.n} preguntas)`} />
      </div>
      <p style={pSmall}>
        {ultimoSim ? `El último simulacro (${fechaCorta(isoLocal(new Date(ultimoSim.fecha)))}, ${ultimoSim.n} preguntas) da ${fmtNum(nota30(ultimoSim), 2)} sobre 30. ` : "Aún no has hecho ningún simulacro de 50 preguntas o más. "}
        La estimación aplica tu acierto y tus fallos de cada tema al reparto del examen de Pamplona. Corte: 15. Objetivo: 30.
      </p>
      {(rf.reales.v > 0 || rf.app.v > 0) && (
        <>
          <Label style={{ marginTop: 14 }}>Exámenes reales frente a preguntas de la app</Label>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(130px,1fr))", gap: 12, marginBottom: 8 }}>
            <Stat n={pctDe(rf.reales) === null ? "—" : `${pctDe(rf.reales)} %`} label={`acierto en preguntas de exámenes reales (${rf.reales.a} de ${rf.reales.v})`} />
            <Stat n={pctDe(rf.app) === null ? "—" : `${pctDe(rf.app)} %`} label={`acierto en preguntas de la app (${rf.app.a} de ${rf.app.v})`} />
          </div>
          <p style={pSmall}>Cuenta cada vez que te ha salido una pregunta, también las repetidas; los blancos cuentan como no acertadas. Las de exámenes reales incluyen las de otras administraciones.</p>
        </>
      )}
      {sims.length > 0 && (
        <>
          <Label style={{ marginTop: 14 }}>Nota sobre 30 en los simulacros</Label>
          <LineaEvolucion puntos={sims.map((s) => ({ etiqueta: fechaCorta(isoLocal(new Date(s.fecha))), valor: nota30(s) }))} max={30} refs={[{ valor: 15, texto: "corte" }]} formato={(v) => fmtNum(v, v % 1 ? 1 : 0)} color={C.red} />
        </>
      )}
      <Label style={{ marginTop: 14 }}>Porcentaje de acierto por día</Label>
      <LineaEvolucion puntos={dias.map((d) => ({ etiqueta: fechaCorta(d.d), valor: pct(d) }))} max={100} formato={(v) => `${Math.round(v)} %`} color={C.ink} />
      <p style={{ ...pSmall, marginTop: 6 }}>Las sesiones de hoy llevan muchos fallos que vuelven, así que su acierto sale más bajo que el de un simulacro.</p>
    </Ficha>
  );
}

function Progreso({ state, persist, abrirSesion }) {
  const entradas = Object.entries(state.temas).map(([k, t]) => ({ k, ...t, pct: t.vistas ? Math.round((t.aciertos / t.vistas) * 100) : 0 })).sort((a, b) => a.pct - b.pct);
  const flojos = entradas.filter((e) => e.vistas >= 3 && e.pct < 60);
  const reset = async () => { if (window.confirm("¿Borrar todo el progreso (test y supuestos)? No se puede deshacer.")) await persist(defaultState()); };

  // Preguntas del examen que se escaparían en cada tema: las que caen según el reparto
  // estimado × la parte que no aciertas. Solo con 5 o más preguntas contestadas del tema.
  const MIN_VISTAS = 5;
  const porTema = Object.entries(REPARTO_PAMPLONA).filter(([, n]) => n > 0).map(([t, n]) => {
    const s = state.temas[t] || {};
    const vistas = s.vistas || 0;
    const acierto = vistas ? (s.aciertos || 0) / vistas : null;
    return { t, n, vistas, acierto, escapan: acierto === null ? null : n * (1 - acierto) };
  });
  const perdidas = porTema.filter((x) => x.vistas >= MIN_VISTAS).sort((a, b) => b.escapan - a.escapan).slice(0, 12);
  const maxEscapan = Math.max(0.01, ...perdidas.map((x) => x.escapan));
  const sinDatos = porTema.filter((x) => x.vistas < MIN_VISTAS && x.n >= 2).sort((a, b) => b.n - a.n);
  const idsActivos = useMemo(() => new Set(ACTIVAS_REPASO.map((q) => q.id)), []);
  const cajas = resumenCajas(state.preguntas, state.falladas, idsActivos);
  const vencidas = preguntasVencidas(ACTIVAS_REPASO, state.preguntas, state.falladas).length;

  // Informe en texto para pegarlo en el chat con Claude y que prepare preguntas sobre los fallos.
  const [informe, setInforme] = useState("");
  const [copiado, setCopiado] = useState(null);
  const generarInforme = () => {
    const mapa = new Map(TODAS_ACTIVAS.map((q) => [q.id, q]));
    const lineas = [`INFORME DE FALLOS · OpoPamplona · ${new Date().toLocaleDateString("es-ES")}`];
    const ses = state.sesiones || [];
    lineas.push(`Tandas guardadas: ${ses.length} · en repaso: ${cajas.enRepaso} · superadas: ${cajas.superadas} · vencen hoy: ${vencidas}`);
    const sims = ses.filter((s) => s.titulo === TITULO_SIMULACRO_PAMPLONA).map((s) => fmtNum(netasDe(s)));
    if (sims.length) lineas.push(`Simulacros Pamplona (netas): ${sims.join(" · ")}`);
    const cf = state.confianza || {};
    const seg = NIVELES_SEGURIDAD.filter((n) => cf[n.id]).map((n) => `${n.nombre} ${cf[n.id].aciertos}✓/${cf[n.id].fallos}✗`);
    if (seg.length) lineas.push(`Seguridad: ${seg.join(" · ")}`);
    const rf = realesFrenteApp(state.preguntas);
    lineas.push(`Acierto en exámenes reales: ${pctDe(rf.reales) ?? "-"}% (${rf.reales.a}✓/${rf.reales.f}✗ de ${rf.reales.v}) · en preguntas de la app: ${pctDe(rf.app) ?? "-"}% (${rf.app.a}✓/${rf.app.f}✗ de ${rf.app.v})`);
    lineas.push("", "TEMAS · contestadas · % acierto · preguntas en el reparto");
    Object.entries(state.temas)
      .map(([t, s]) => ({ t, v: s.vistas || 0, pct: s.vistas ? Math.round(((s.aciertos || 0) / s.vistas) * 100) : 0, n: REPARTO_PAMPLONA[t] || 0 }))
      .sort((a, b) => b.n * (100 - b.pct) - a.n * (100 - a.pct))
      .forEach((x) => lineas.push(`${x.t} · ${x.v} · ${x.pct}% · ${x.n}`));
    lineas.push("", "PREGUNTAS MÁS FALLADAS · id · tema · fallos/vistas · caja · enunciado");
    Object.entries(state.preguntas || {})
      .filter(([id, h]) => (h.fallos || 0) > 0 && mapa.has(id))
      .sort((a, b) => (b[1].fallos - a[1].fallos) || ((b[1].ultima || 0) - (a[1].ultima || 0)))
      .slice(0, 60)
      .forEach(([id, h]) => { const q = mapa.get(id); lineas.push(`${id} · ${q.tema} · ${h.fallos}/${h.vistas} · caja ${h.caja ?? "-"} · ${q.q.slice(0, 110)}`); });
    return lineas.join("\n");
  };
  const copiarInforme = async () => {
    const texto = generarInforme();
    setInforme(texto);
    try { await navigator.clipboard.writeText(texto); setCopiado(true); } catch { setCopiado(false); }
  };

  // Ver una tanda antigua (las que se guardaron con detalle).
  const [verFecha, setVerFecha] = useState(null);
  const fechaLarga = (f) => new Date(f).toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
  const sesionVista = verFecha ? (state.sesiones || []).find((x) => x.fecha === verFecha) : null;
  if (sesionVista) {
    const items = (sesionVista.detalle || []).map((d) => ({ q: PREGUNTA_POR_ID.get(d.id), elegida: d.r, conf: d.s })).filter((x) => x.q);
    const porRepetir = items.filter((x) => esPreguntaActiva(x.q) && x.elegida !== x.q.c).length;
    return (
      <div>
        <button className="cta" style={{ ...ctaGhost, marginBottom: 14 }} onClick={() => setVerFecha(null)}>← Volver al progreso</button>
        <Ficha codigo={`TANDA ANTIGUA · ${fechaLarga(sesionVista.fecha)}`} titulo={sesionVista.titulo || `Tanda · ${sesionVista.n} preguntas`}>
          <p style={{ ...pSmall, fontFamily: MONO }}>{sesionVista.aciertos}✓ · {sesionVista.fallos}✗ · {sesionVista.blancos}∅ / {sesionVista.n} · {fmtNum(netasDe(sesionVista), 2)} netas</p>
          {porRepetir > 0 && (
            <div style={{ marginBottom: 16 }}>
              <button className="cta" style={ctaPrimary} onClick={() => abrirSesion({ repetirSesion: sesionVista.fecha })}>Repetir {porRepetir === 1 ? "el fallo" : `los ${porRepetir} fallos y blancos`} →</button>
              <p style={{ ...pSmall, margin: "8px 0 0" }}>Hasta acertar cada uno, con su explicación. No cambia las estadísticas. La ronda no se guarda si cierras la app.</p>
            </div>
          )}
          <RevisionTanda items={items} state={state} persist={persist} />
        </Ficha>
      </div>
    );
  }

  return (
    <div>
      <Evolucion state={state} />
      <Ficha codigo="PRIORIDADES" titulo="Dónde pierdes puntos">
        <p style={p}>Preguntas del examen que se te escaparían en cada tema: las que caen según el reparto estimado de Pamplona por la parte que fallas o dejas en blanco. Arriba, lo que más te cuesta.</p>
        {perdidas.length === 0 ? <p style={pSmall}>Aún no hay datos: hace falta haber contestado al menos {MIN_VISTAS} preguntas de un tema.</p> : (
          <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 8, marginBottom: 12 }}>
            {perdidas.map((x) => (
              <div key={x.t} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ fontFamily: MONO, fontSize: 11, width: 38, color: C.ink2, flexShrink: 0 }}>{x.t}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: SANS, fontSize: 12.5, color: C.ink, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{temaTitulo(x.t)}</div>
                  <div style={{ height: 6, background: C.hair, borderRadius: 3, marginTop: 3, overflow: "hidden" }}><div style={{ width: `${(x.escapan / maxEscapan) * 100}%`, height: "100%", background: C.red }} /></div>
                </div>
                <div style={{ fontFamily: MONO, fontSize: 12, width: 92, textAlign: "right", color: C.ink, flexShrink: 0 }}>{fmtNum(x.escapan)} de {x.n}</div>
              </div>
            ))}
          </div>
        )}
        {sinDatos.length > 0 && <p style={pSmall}>Sin datos suficientes en temas que pesan: {sinDatos.map((x) => `${x.t} (${x.n})`).join(", ")}.</p>}
      </Ficha>

      <Ficha codigo="REPASO" titulo="Tus fallos en repaso">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(110px,1fr))", gap: 12, marginBottom: 14 }}>
          <Stat n={vencidas} label="vuelven hoy" accent={vencidas ? C.red : C.ok} />
          <Stat n={cajas.enRepaso} label="en repaso" />
          <Stat n={cajas.superadas} label="superadas" accent={C.ok} />
        </div>
        <p style={pSmall}>Cada fallo, blanco o acierto a ciegas vuelve al día siguiente; si lo aciertas cuando le toca (seguro o con duda), a los 3, 7, 14 y 30 días. Tras acertarlo a los 30 días, queda superado. Solo entran los temas con alguna pregunta en el reparto estimado de Pamplona; los fallos de los demás siguen saliendo en las sesiones de su bloque y en «Repasar mis fallos» (en «Más modos»).</p>
        <Label style={{ marginTop: 14 }}>Pasar tus fallos a Claude</Label>
        <p style={pSmall}>Copia un informe con tus temas y tus preguntas más falladas, pégalo en el chat con Claude y te prepara preguntas nuevas sobre lo que fallas, sacadas del texto de la norma.</p>
        <button className="cta" style={ctaGhost} onClick={copiarInforme}>Copiar mis fallos para Claude</button>
        {copiado === true && <p style={{ ...pSmall, marginTop: 8, color: C.ok }}>Copiado. Pégalo en el chat con Claude.</p>}
        {copiado === false && (
          <>
            <p style={{ ...pSmall, marginTop: 8, color: C.red }}>No se ha podido copiar solo. Mantén pulsado el texto, selecciónalo todo y cópialo.</p>
            <textarea readOnly value={informe} rows={8} onFocus={(e) => e.target.select()} style={{ width: "100%", boxSizing: "border-box", fontFamily: MONO, fontSize: 11, color: C.ink, background: C.card, border: `1px solid ${C.hair}`, borderRadius: 4, padding: 8 }} />
          </>
        )}
      </Ficha>

      <Ficha codigo="PROGRESO" titulo="Dónde estás flojo">
        {entradas.length === 0 ? <p style={p}>Aún no hay datos. Haz una tanda de test y aparecerá tu rendimiento por tema.</p> : (
          <>
            {flojos.length > 0 && (
              <div style={{ borderLeft: `3px solid ${C.red}`, padding: "8px 14px", background: C.redSoft, marginBottom: 16 }}>
                <div style={{ fontFamily: MONO, fontSize: 10.5, letterSpacing: 1, color: C.red, marginBottom: 4 }}>PRIORIDAD</div>
                <p style={{ ...pSmall, margin: 0 }}>Temas por debajo del 60%: {flojos.map((f) => f.k).join(", ")}. Repásalos antes de avanzar.</p>
              </div>
            )}
            <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 8 }}>
              {entradas.map((e) => (
                <div key={e.k} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ fontFamily: MONO, fontSize: 11, width: 38, color: C.ink2, flexShrink: 0 }}>{e.k}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: SANS, fontSize: 12.5, color: C.ink, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{temaTitulo(e.k)}</div>
                    <div style={{ height: 6, background: C.hair, borderRadius: 3, marginTop: 3, overflow: "hidden" }}><div style={{ width: `${e.pct}%`, height: "100%", background: e.pct >= 70 ? C.ok : e.pct >= 50 ? C.amber : C.red }} /></div>
                  </div>
                  <div style={{ fontFamily: MONO, fontSize: 12, width: 64, textAlign: "right", color: C.ink, flexShrink: 0 }}>{e.pct}% <span style={{ color: C.ink2, fontSize: 10 }}>({e.vistas})</span></div>
                </div>
              ))}
            </div>
          </>
        )}
      </Ficha>
      {state.sesiones.length > 0 && (
        <Ficha codigo="HISTORIAL" titulo="Últimas tandas">
          <div style={{ display: "grid", gap: 6 }}>
            {[...state.sesiones].reverse().slice(0, 30).map((s, i) => (
             <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, fontFamily: MONO, fontSize: 12, color: C.ink2, borderBottom: `1px solid ${C.hair}`, paddingBottom: 5 }}>
  <span style={{ minWidth: 0 }}>
    <b style={{ color: C.ink }}>{s.titulo || `Tanda · ${s.n} preguntas`}</b><br />
    {new Date(s.fecha).toLocaleDateString("es-ES", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}
  </span>
  <span style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
    <span><b style={{ color: C.ok }}>{s.aciertos}✓</b> · <b style={{ color: C.red }}>{s.fallos}✗</b> · {s.blancos}∅ <span style={{ color: C.ink }}>/ {s.n}</span></span>
    {s.detalle && s.detalle.length > 0 && <button className="cta" style={{ ...ctaGhost, padding: "5px 10px", fontSize: 11 }} onClick={() => { setVerFecha(s.fecha); window.scrollTo({ top: 0 }); }}>Ver</button>}
  </span>
</div>
            ))}
            <p style={{ ...pSmall, margin: "4px 0 0" }}>Las tandas hechas desde el 10 de noviembre se pueden volver a ver con «Ver». Las anteriores solo guardaron el resumen.</p>
          </div>
        </Ficha>
      )}
      <div style={{ marginTop: 18 }}><button className="cta" style={{ ...ctaGhost, color: C.red, borderColor: C.red }} onClick={reset}>Borrar progreso</button></div>
    </div>
  );
}

/* ---------- REVISIÓN DE UNA TANDA ----------
   items: [{ q, elegida (índice original o null), conf ("seguro" | "dudo" | "ciegas" | null) }].
   Se usa al acabar una tanda y para ver tandas antiguas desde Progreso. */
function RevisionTanda({ items, state, persist }) {
  const [filtro, setFiltro] = useState("todas");
  const res = items.map((it, i) => {
    const blank = it.elegida === null || it.elegida === undefined;
    return { ...it, i, blank, ok: !blank && it.elegida === it.q.c };
  });
  const f = res.filter((x) => !x.ok && !x.blank).length, b = res.filter((x) => x.blank).length;
  const seguroMal = res.filter((x) => !x.ok && !x.blank && x.conf === "seguro").length;
  const visibles = res.filter((x) => (filtro === "fallos" ? !x.ok && !x.blank : filtro === "blancos" ? x.blank : filtro === "seguroMal" ? !x.ok && !x.blank && x.conf === "seguro" : true));
  const nombre = (c) => (NIVELES_SEGURIDAD.find((n) => n.id === c) || {}).nombre;
  return (
    <>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
        <Chip on={filtro === "todas"} onClick={() => setFiltro("todas")}>Todas ({res.length})</Chip>
        <Chip on={filtro === "fallos"} onClick={() => setFiltro("fallos")} disabled={!f}>Solo fallos ({f})</Chip>
        <Chip on={filtro === "blancos"} onClick={() => setFiltro("blancos")} disabled={!b}>Solo en blanco ({b})</Chip>
        {seguroMal > 0 && <Chip on={filtro === "seguroMal"} onClick={() => setFiltro("seguroMal")}>Falladas yendo seguro ({seguroMal})</Chip>}
      </div>
      {visibles.map((x) => {
        const { q, i } = x;
        const acc = x.ok ? C.ok : x.blank ? C.ink2 : C.red;
        return (
          <div key={`${q.id}-${i}`} style={{ border: `1px solid ${C.hair}`, borderLeft: `3px solid ${acc}`, borderRadius: 4, padding: 14, marginBottom: 12, background: C.paper }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap", marginBottom: 8 }}>
              <span style={{ fontFamily: MONO, fontSize: 10.5, letterSpacing: 0.5, color: C.ink2 }}>{i + 1} · {q.tema} — {temaTitulo(q.tema)}</span>
              <span style={{ fontFamily: MONO, fontSize: 10.5, letterSpacing: 1, fontWeight: 700, color: acc }}>
                {x.ok ? "✓ ACIERTO" : x.blank ? "— EN BLANCO" : "✗ FALLO"}
                {nombre(x.conf) && <span style={{ color: !x.ok && !x.blank && x.conf === "seguro" ? C.red : C.ink2, fontWeight: 600 }}>{` · marcaste ${nombre(x.conf).toLowerCase()}`}</span>}
              </span>
            </div>
            <p style={{ ...p, fontWeight: 600 }}>{q.q}</p>
            <div style={{ display: "grid", gap: 6, margin: "10px 0 12px" }}>
              {q.o.map((texto, k) => {
                const esCorrecta = k === q.c, esTuya = x.elegida === k;
                let bg = C.card, border = C.hair;
                if (esCorrecta) { bg = C.okSoft; border = C.ok; } else if (esTuya) { bg = C.redSoft; border = C.red; }
                return (
                  <div key={k} className="fila-opcion" style={{ padding: "9px 12px", background: bg, border: `1.5px solid ${border}`, borderRadius: 4, fontFamily: SANS, fontSize: 14, color: C.ink, display: "flex", gap: 10, lineHeight: 1.45 }}>
                    <span style={{ fontFamily: MONO, fontWeight: 700, color: esCorrecta ? C.ok : C.ink2 }}>{String.fromCharCode(97 + k)})</span>
                    <span style={{ flex: 1 }}>{texto}</span>
                    {(esCorrecta || esTuya) && (
                      <span className="etq-opcion" style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 0.5, alignSelf: "center", whiteSpace: "nowrap", color: esCorrecta ? C.ok : C.red }}>
                        {esCorrecta && esTuya ? "correcta · tu respuesta" : esCorrecta ? "correcta" : "tu respuesta"}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
            <div style={{ borderLeft: `3px solid ${C.slate}`, padding: "8px 14px", background: C.card }}>
              <div style={{ fontFamily: MONO, fontSize: 10.5, letterSpacing: 1, color: C.slate, marginBottom: 4 }}>EXPLICACIÓN</div>
              <p style={{ ...pSmall, margin: 0 }}>{q.exp}</p>
              {!x.ok && <ApuntarRegla key={`${q.id}-${i}`} q={q} state={state} persist={persist} />}
            </div>
          </div>
        );
      })}
    </>
  );
}

/* ---------- APUNTAR REGLA ----------
   Guarda en una línea la regla que explica un fallo, al final de las anotaciones del
   tema (las mismas que se editan en Resúmenes), con el id de la pregunta. */
function ApuntarRegla({ q, state, persist }) {
  const [texto, setTexto] = useState("");
  const [guardada, setGuardada] = useState(false);
  const guardar = async () => {
    const limpio = texto.trim().replace(/\s+/g, " ");
    if (!limpio) return;
    const previas = (state.notasResumen || {})[q.tema] || "";
    const linea = `- ${limpio} (${q.id})`;
    await persist({ ...state, notasResumen: { ...(state.notasResumen || {}), [q.tema]: previas.trim() ? `${previas.trimEnd()}\n${linea}` : linea } });
    setGuardada(true); setTexto("");
  };
  return (
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginTop: 10 }}>
      <input value={texto} onChange={(e) => { setTexto(e.target.value); setGuardada(false); }} onKeyDown={(e) => { if (e.key === "Enter") guardar(); }}
        placeholder="Apuntar la regla en una línea" aria-label="Regla que explica el fallo"
        style={{ flex: "1 1 200px", minWidth: 0, fontFamily: SANS, fontSize: 13.5, padding: "8px 10px", border: `1.5px solid ${C.hair}`, borderRadius: 4, background: C.card, color: C.ink }} />
      <button className="cta" style={{ ...ctaGhost, padding: "7px 12px", fontSize: 12 }} onClick={guardar} disabled={!texto.trim()}>Guardar</button>
      {guardada && <span style={{ ...pSmall, margin: 0, color: C.ok }}>Guardada en las anotaciones de {q.tema}.</span>}
    </div>
  );
}

/* ---------- UI ---------- */
function Ficha({ codigo, titulo, children }) {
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
const Stat = ({ n, label, accent }) => (
  <div style={{ border: `1px solid ${C.hair}`, background: C.card, borderRadius: 6, padding: "12px 14px" }}>
    <div style={{ fontFamily: MONO, fontSize: 26, fontWeight: 700, color: accent || C.ink, lineHeight: 1 }}>{n}</div>
    <div style={{ fontFamily: MONO, fontSize: 10, letterSpacing: 0.5, color: C.ink2, marginTop: 6, textTransform: "uppercase" }}>{label}</div>
  </div>
);
const Chip = ({ on, onClick, disabled, children }) => (
  <button onClick={onClick} disabled={disabled} className="opt" style={{ fontFamily: MONO, fontSize: 12.5, padding: "7px 13px", borderRadius: 20, cursor: disabled ? "not-allowed" : "pointer", border: `1.5px solid ${on ? C.ink : C.hair}`, background: on ? C.ink : "transparent", color: on ? C.paper : (disabled ? C.hair : C.ink2), fontWeight: on ? 700 : 500 }}>{children}</button>
);
const Label = ({ children, style }) => (<div style={{ fontFamily: MONO, fontSize: 10.5, letterSpacing: 1, color: C.ink2, marginBottom: 7, textTransform: "uppercase", ...style }}>{children}</div>);

const wrap = { minHeight: "100vh", background: C.paper, color: C.ink, fontFamily: SANS, backgroundImage: `linear-gradient(${C.hairA} 1px, transparent 1px), linear-gradient(90deg, ${C.hairA} 1px, transparent 1px)`, backgroundSize: "28px 28px" };
const p = { fontFamily: SANS, fontSize: 14.5, lineHeight: 1.6, color: C.ink, margin: "0 0 10px" };
const pSmall = { fontFamily: SANS, fontSize: 12.5, lineHeight: 1.55, color: C.ink2, margin: "0 0 6px" };
const ctaPrimary = { fontFamily: MONO, fontSize: 13, fontWeight: 700, padding: "11px 20px", background: C.red, color: "#fff", border: "none", borderRadius: 4, cursor: "pointer", letterSpacing: 0.3 };
const ctaGhost = { fontFamily: MONO, fontSize: 13, fontWeight: 600, padding: "10px 18px", background: "transparent", color: C.ink, border: `1.5px solid ${C.ink}`, borderRadius: 4, cursor: "pointer" };
const selectStyle = { fontFamily: MONO, fontSize: 13, padding: "7px 10px", border: `1.5px solid ${C.hair}`, borderRadius: 4, background: C.card, color: C.ink, cursor: "pointer" };
const baseCSS = `
:root, [data-theme="light"] {
  --c-paper: #EDEAE3; --c-card: #F7F5F0; --c-ink: #1C1B19; --c-ink2: #54514B; --c-hair: #C9C4B8; --c-hair-a: rgba(201,196,184,0.25);
  --c-red: #B0182B; --c-redsoft: #F1DADA; --c-ok: #2F6B3C; --c-oksoft: #DDE9DD; --c-slate: #3B4A5A; --c-amber: #9A6B17;
}
[data-theme="dark"] {
  --c-paper: #18181B; --c-card: #232326; --c-ink: #E8E6E1; --c-ink2: #A8A399; --c-hair: #3F3F46; --c-hair-a: rgba(63,63,70,0.4);
  --c-red: #E5484D; --c-redsoft: #3B1E20; --c-ok: #4ADE80; --c-oksoft: #1C3324; --c-slate: #93C5FD; --c-amber: #FBBF24;
}
* { box-sizing: border-box; } html, body { margin: 0; padding: 0; background: var(--c-paper); } .navbtn:hover { color: ${C.ink} !important; } .opt:hover:not(:disabled) { border-color: ${C.ink} !important; } .cta:hover:not(:disabled) { opacity: 0.9; } .cta:disabled { opacity: 0.4; cursor: not-allowed; } button:focus-visible, textarea:focus-visible, input:focus-visible { outline: 2px solid ${C.slate}; outline-offset: 2px; } @media (prefers-reduced-motion: reduce) { * { transition: none !important; } } .cabecera { position: sticky; top: 0; z-index: 5; } @media (max-width: 720px) { .cabecera { position: static; } .pantalla-test { min-height: 100vh; } .fila-opcion { flex-wrap: wrap; row-gap: 2px !important; } .etq-opcion { order: -1; flex-basis: 100%; align-self: flex-start !important; } .chip-atrasada { flex-basis: 100%; } }`;

