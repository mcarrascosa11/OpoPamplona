import React, { useState, useRef } from "react";
import { temaTitulo } from "../data/temas.js";
import { REPASOS } from "../data/repasos.js";
import { SUPUESTOS } from "../data/supuestos.js";
import { saveState, syncDisponible, getCodigo, setCodigo, codigoSeguro, generarCodigoSeguro } from "../lib/storage.js";
import { REPARTO_PAMPLONA } from "../data/reparto.js";
import { FASES, faseDe, inicioFinal } from "../lib/fases.js";
import { NUCLEO, PARA_SUPERAR, planNucleo, resumenNucleo } from "../lib/nucleo.js";
import { semanaPlan, sesionesPendientes, isoLocal, planDelDia } from "../lib/plan.js";
import { REALES_ACTIVAS, PREGUNTAS_ACTIVAS, rendimiento, pctTema, C, MONO, SANS, netasDe, fmtNum, TITULO_SIMULACRO_PAMPLONA, recortarDiario, temaResumenDelDia, temaRepasoDePlan, leerRepasoDePlan, temasRefuerzo, NUM_REFUERZO, leerTanda, borrarTanda, contestadasTanda, Ficha, Stat, Chip, Label, p, pSmall, ctaPrimary, ctaGhost } from "../base.jsx";
import { flojosDelDia, leerRonda } from "./Tarjetas.jsx";

/* ---------- INICIO + sincronización ---------- */
// Artículos del núcleo que tocan en la sesión de un bloque: { fallos, repaso, nuevos }.
export const planDeSesion = (state, bloque, n) => planNucleo({ nucleo: state.nucleo, historial: state.preguntas, temas: bloque.temas, n, finalDesde: inicioFinal(isoLocal(new Date())) });
export const textoPlan = (plan, bloque, n) => {
  const partes = [
    plan.fallos.length ? `primero, ${plan.fallos.length === 1 ? "el artículo que fallaste" : `los ${plan.fallos.length} artículos que fallaste`} la última vez` : "",
    plan.repaso.length ? `${plan.repaso.length} de repaso` : "",
    plan.nuevos.length ? `${plan.nuevos.length === 1 ? "un artículo nuevo" : `${plan.nuevos.length} artículos nuevos`}` : "",
  ].filter(Boolean);
  const lista = partes.length > 1 ? `${partes.slice(0, -1).join(", ")} y ${partes[partes.length - 1]}` : partes[0] || "";
  const sobran = n - plan.fallos.length - plan.repaso.length - plan.nuevos.length;
  return [lista, sobran > 0 ? `${lista ? "las demás" : "todas"}, de ${bloque.detalle}` : ""].filter(Boolean).join("; ") + ".";
};
// Avance en los artículos del núcleo: superados, en marcha y por empezar.
export function BarraNucleo({ nucleo }) {
  const r = resumenNucleo(nucleo);
  const tramo = (n, color) => (n ? <div style={{ width: `${(n / r.total) * 100}%`, height: "100%", background: color }} /> : null);
  return (
    <>
      <div role="img" aria-label={`${r.superadas} superados, ${r.enMarcha} en marcha y ${r.sinEmpezar} por empezar, de ${r.total}`} style={{ display: "flex", height: 10, background: C.hair, borderRadius: 5, overflow: "hidden", marginBottom: 8 }}>{tramo(r.superadas, C.ok)}{tramo(r.enMarcha, C.amber)}</div>
      <p style={{ ...pSmall, fontFamily: MONO, margin: 0 }}><b style={{ color: C.ok }}>{r.superadas}</b> superados · <b style={{ color: C.amber }}>{r.enMarcha}</b> en marcha · <b>{r.sinEmpezar}</b> por empezar</p>
    </>
  );
}
// Lo que toca hoy según la semana tipo del plan de estudio, con la semana en un calendario:
// cada día hecho, pendiente u hoy. Tocar un día pendiente abre su sesión en Test.
// Un día atrasado se puede «saltar»: cuenta como hecho sin tanda (state.planSaltados).
function HoyToca({ state, persist, abrirSesion, abrirResumen, abrirTarjetas }) {
  const hoy = new Date();
  const dia = hoy.getDay();
  const { tipo: tipoHoy, bloque = null } = planDelDia(hoy);
  const simulacros = (state.sesiones || []).filter((s) => s.titulo === TITULO_SIMULACRO_PAMPLONA).slice(-6);
  const [, refrescar] = useState(0); // para repintar al descartar la tanda a medias (vive en localStorage)
  const saltados = state.planSaltados || [];
  const refuerzo = temasRefuerzo(state);
  const semana = semanaPlan(state.sesiones, hoy, saltados);
  const tandaAMedias = leerTanda();
  const pendientes = sesionesPendientes(state.sesiones, hoy, saltados);
  const [verAtrasadas, setVerAtrasadas] = useState(false); // solo se ven las dos más recientes hasta pedir las demás
  // Saltar un día atrasado: queda como hecho y, si la tanda a medias era la de ese día, se descarta.
  const saltar = (d) => {
    if (tandaAMedias && tandaAMedias.planFecha === d.iso) borrarTanda();
    persist({ ...state, planSaltados: [...new Set([...saltados, d.iso])] });
  };
  const deHoy = semana.find((d) => d.iso === isoLocal(hoy));
  const hoyIso = isoLocal(hoy);
  const diaHoy = (state.diario || {})[hoyIso] || {};
  const temaRes = temaResumenDelDia(bloque, state, hoyIso);
  const flojosHoy = flojosDelDia(state, hoyIso);
  const yaEsta = tipoHoy === "vispera" || tipoHoy === "examen"; // esos días, solo lo imprescindible
  const leerResumen = (t) => {
    if (!diaHoy.resumen) persist({ ...state, diario: recortarDiario({ ...(state.diario || {}), [hoyIso]: { ...diaHoy, resumen: t } }) });
    abrirResumen(t);
  };
  const titulo = bloque ? `${bloque.nombre} · ${bloque.titulo}` : { simulacro: "Sábado · Simulacro Pamplona", vispera: "Viernes · Mañana es el examen", examen: "Sábado · Examen" }[tipoHoy] || "Día libre";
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
          const pulsable = (d.item.bloque || d.item.tipo === "simulacro") && (d.estado === "pendiente" || d.estado === "hoy" || d.estado === "saltada");
          return (
            <button key={d.iso} className="opt" disabled={!pulsable} onClick={() => abrir(d)}
              title={`${d.largo} · ${d.nombre}${e.marca ? ` · ${e.marca}` : ""}`}
              style={{ minWidth: 0, padding: "6px 2px", borderRadius: 4, border: `1.5px solid ${e.border}`, background: e.bg, cursor: pulsable ? "pointer" : "default", textAlign: "center", fontFamily: MONO, color: e.color }}>
              <div style={{ fontSize: 11, fontWeight: 700 }}>{d.corto}</div>
              <div style={{ fontSize: 9.5, marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{d.estado === "hecha" ? "✓" : d.estado === "saltada" ? "salt." : d.estado === "pendiente" ? "pend." : d.estado === "hoy" ? "hoy" : d.estado === "libre" ? "libre" : d.item.tipo === "simulacro" ? "simul." : d.item.tipo === "examen" ? "examen" : "·"}</div>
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
        const hecho1 = !!diaHoy.resumen, hecho2 = deHoy.estado === "hecha", hecho3 = hecho2 && (!!diaHoy.tarjetas || !flojosHoy.length);
        const rend = rendimiento(state, temaRes);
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
                <p style={{ ...pSmall, margin: "0 0 8px" }}>{temaTitulo(temaRes)}. Es, de este bloque, el tema que más puntos te quita: pesa {REPARTO_PAMPLONA[temaRes]} de 100{rend.v >= 10 ? ` y aciertas el ${pctTema(rend)}${rend.reciente ? " últimamente" : ""}` : ""}. {REPASOS[temaRes] ? `Son ${REPASOS[temaRes].reglas.length} reglas con los datos tapados: di cada uno antes de destaparlo.` : "Mira las tablas y las reglas antes del test."}</p>
                <button className="cta" style={hecho1 ? ctaGhost : ctaPrimary} onClick={() => leerResumen(temaRes)}>{REPASOS[temaRes] ? (hecho1 ? "Volver al repaso" : "Hacer el repaso →") : (hecho1 ? "Volver al resumen" : "Leer el resumen →")}</button>
              </>
            ))}
            {paso(2, hecho2, "Test · sesión de hoy", (
              <>
                <p style={{ ...pSmall, margin: hecho2 ? 0 : "0 0 8px" }}>{hecho2 ? "Hecha. Lo que has fallado te sale al empezar la siguiente." : `30 preguntas: ${textoPlan(planDeSesion(state, bloque, 30), bloque, 30)}`}</p>
                {!hecho2 && <button className="cta" style={hecho1 || !temaRes ? ctaPrimary : ctaGhost} onClick={() => abrir(deHoy)}>Empezar la sesión →</button>}
              </>
            ))}
            {paso(3, hecho3, "Tarjetas de lo flojo", (
              <>
                <p style={{ ...pSmall, margin: hecho2 && !hecho3 ? "0 0 8px" : 0 }}>{hecho3 ? "Hecho." : hecho2 ? `${flojosHoy.length === 1 ? "Un artículo que has" : `${flojosHoy.length} artículos que has`} fallado o dudado hoy. Rellena los datos que faltan; mañana te lo pregunta el test.` : "Al acabar el test, a rellenar los datos de lo que hayas fallado o dudado."}</p>
                {hecho2 && !hecho3 && <button className="cta" style={ctaPrimary} onClick={() => abrirTarjetas({ claves: flojosHoy, planFecha: hoyIso })}>{leerRonda()?.planFecha === hoyIso ? "Seguir con las tarjetas →" : "Hacer las tarjetas →"}</button>}
              </>
            ))}
          </div>
        );
      })()}
      {tipoHoy === "simulacro" && deHoy?.estado !== "hecha" && <p style={p}>Simulacro de 100 con el reparto de Pamplona. Contéstalas todas, como en el examen, y marca «a ciegas» en las que no sepas: así vuelven igual. Mejor a las 9 de la mañana, que es la hora del examen.</p>}
      {tipoHoy === "simulacro" && deHoy?.estado === "hecha" && flojosHoy.length > 0 && !diaHoy.tarjetas && <button className="cta" style={{ ...ctaPrimary, marginBottom: 12 }} onClick={() => abrirTarjetas({ claves: flojosHoy, planFecha: hoyIso })}>Tarjetas de lo fallado ({flojosHoy.length}) →</button>}
      {tipoHoy === "vispera" && <p style={p}>Hoy no hay test. Si te apetece, unas tarjetas rápidas; ya está todo hecho. Para mañana: DNI y bolígrafo azul o negro. A las 9:00 en el aulario de la UPNA.</p>}
      {tipoHoy === "examen" && <p style={p}>A las 9:00 en el aulario de la UPNA, con el DNI y bolígrafo azul o negro. Contéstalas todas: primero las que sabes, después las dudosas.</p>}
      {deHoy?.estado === "hecha" && !bloque && <p style={p}>La sesión de hoy ya está hecha.{pendientes.length ? " Si te apetece, puedes recuperar una atrasada." : ""}</p>}
      {tipoHoy === "libre" && dia === 0 && <p style={p}>Día libre.{pendientes.length ? " Si te apetece, puedes recuperar una sesión atrasada." : ""} La de mañana empezará por lo que fallaste.</p>}
      {pendientes.length > 0 && !yaEsta && (
        <div style={{ marginBottom: 12 }}>
          <Label>Atrasadas · toca una para hacerla</Label>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
            {(verAtrasadas ? pendientes : pendientes.slice(0, 2)).map((d) => {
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
          {pendientes.length > 2 && !verAtrasadas && <button className="opt" onClick={() => setVerAtrasadas(true)} style={{ fontFamily: MONO, fontSize: 11.5, padding: "6px 0", border: "none", background: "transparent", color: C.ink2, cursor: "pointer", textDecoration: "underline" }}>Ver las otras {pendientes.length - 2}</button>}
          <p style={{ ...pSmall, margin: 0 }}>«Repaso» abre el de ese día. No hace falta recuperarlas todas: tus fallos no se pierden, salen primero en la siguiente sesión. Si solo puedes hacer una, mejor la de hoy; si un día puedes más, recupera la atrasada que más pesa. Si no la vas a hacer, «Saltar» la marca como hecha y la quita de aquí.</p>
        </div>
      )}
      {simulacros.length > 0 && !yaEsta && (
        <p style={{ ...pSmall, fontFamily: MONO }}>
          Simulacros Pamplona (netas): {simulacros.map((s) => fmtNum(netasDe(s))).join(" · ")} · corte 50
        </p>
      )}
      {nSeguro >= 10 && !yaEsta && (
        <p style={{ ...pSmall, fontFamily: MONO, color: seguro.aciertos / nSeguro >= 0.95 ? C.ok : C.red }}>
          Cuando marcas «seguro» aciertas el {Math.round((seguro.aciertos / nSeguro) * 100)} % · objetivo: 100 %
        </p>
      )}
      {deHoy && deHoy.estado === "hoy" && tipoHoy === "simulacro" && <button className="cta" style={ctaPrimary} onClick={() => abrir(deHoy)}>Empezar el simulacro →</button>}
      <div style={{ borderTop: `1px solid ${C.hair}`, marginTop: 16, paddingTop: 12 }}>
        <Label>¿Un rato suelto?</Label>
        <p style={{ ...pSmall, margin: "0 0 10px" }}>Tarjetas rápidas, para el móvil en cualquier momento del día.{yaEsta ? "" : <> Si tienes más tiempo, un refuerzo: {NUM_REFUERZO} preguntas de los temas que más puntos te quitan ({refuerzo.map((r) => `${r.tema}${r.vistas >= 10 ? ` ${Math.round(r.acierto * 100)} %` : ""}`).join(", ")}).</>}</p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button className="cta" style={ctaGhost} onClick={() => abrirTarjetas(null)}>Tarjetas →</button>
          {!yaEsta && <button className="cta" style={ctaGhost} onClick={() => abrirSesion({ modo: "refuerzo" })}>Refuerzo →</button>}
        </div>
      </div>
    </Ficha>
  );
}

export function Inicio({ state, persist, abrirSesion, abrirResumen, abrirTarjetas, reload }) {
  const [codigo, setCod] = useState(getCodigo());
  const [backupMsg, setBackupMsg] = useState(null); // { ok, texto }
  const [syncMsg, setSyncMsg] = useState(null);
  const fileInputRef = useRef(null);
  const vistas = Object.values(state.temas).reduce((a, t) => a + (t.vistas || 0), 0);
  const aciertos = Object.values(state.temas).reduce((a, t) => a + (t.aciertos || 0), 0);
  const fallos = Object.values(state.temas).reduce((a, t) => a + (t.fallos || 0), 0);
  const pct = vistas ? Math.round((aciertos / vistas) * 100) : 0;
  const [masInicio, setMasInicio] = useState(false);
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
      <HoyToca state={state} persist={persist} abrirSesion={abrirSesion} abrirResumen={abrirResumen} abrirTarjetas={abrirTarjetas} />
      {(() => {
        const fase = faseDe(isoLocal(new Date()));
        return (
          <Ficha codigo={fase ? `FASE ${fase.n} DE ${FASES.length} · ${fase.nombre.toUpperCase()}` : "NÚCLEO"} titulo={`Los ${NUCLEO.length} artículos que más caen`}>
            <BarraNucleo nucleo={state.nucleo} />
            <p style={{ ...pSmall, margin: "8px 0 0" }}>{fase ? `${fase.texto} ` : ""}Un artículo queda superado con {PARA_SUPERAR} aciertos en días distintos.</p>
          </Ficha>
        );
      })()}
      <button className="cta" style={{ ...ctaGhost, marginBottom: 14 }} aria-expanded={masInicio} onClick={() => setMasInicio((v) => !v)}>{masInicio ? "Menos ▴" : "Plan, datos, sincronización y copia ▾"}</button>
      {masInicio && <>
      <Ficha codigo="PLAN DE ATAQUE" titulo="Cómo se gana esta plaza">
        <p style={p}>La 1ª prueba (test) es el <b>sábado 6 de marzo de 2027 a las 9:00, en el aulario de la UPNA</b>: 100 preguntas, 30 puntos, cada fallo resta 1/3 y hacen falta 15 puntos. La 2ª (supuestos) vale 70 y pide 35. Sin textos en ninguna de las dos.</p>
        <p style={p}><b>Cómo se estudia cada artículo.</b> Lo fallas en el test, lees la regla, rellenas su tarjeta ese mismo día y el test te lo vuelve a preguntar al siguiente. Después vuelve a los 3, 7 y 14 días. No hace falta releer temas enteros.</p>
        {FASES.map((f) => <p key={f.id} style={p}><b>Fase {f.n}, {f.cuando}: {f.nombre.toLowerCase()}.</b> {f.texto}</p>)}
        <p style={p}><b>En el examen, contéstalas todas.</b> Con cuatro opciones y −1/3, contestar a ciegas ni suma ni resta de media, y en cuanto descartas una opción ya suma.</p>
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

      </>}
    </div>
  );
}
