import React, { useState } from "react";
import { temaTitulo } from "../data/temas.js";
import { UNIDAD, empezada } from "../lib/nucleo.js";
import { TARJETAS, partir, elegirTarjetas, tarjetasDeTema, temasConTarjetas, flojosDeSesion, anotarTarjetas } from "../lib/tarjetas.js";
import { isoLocal } from "../lib/plan.js";
import { C, MONO, SANS, PREGUNTA_POR_ID, recortarDiario, shuffle, Ficha, Chip, Label, p, pSmall, ctaPrimary, ctaGhost } from "../base.jsx";

// Texto con huecos: tapados se ve una caja del ancho de lo que falta; al destapar, el dato en negrita.
export function Tapado({ trozos, abierto }) {
  return trozos.map((x, i) => (x.hueco
    ? <span key={i} aria-label={abierto ? undefined : "hueco"} style={{ fontWeight: 700, borderRadius: 3, padding: "0 3px", margin: "0 1px", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone", ...(abierto ? { background: C.okSoft, color: C.ink } : { background: C.hair, color: "transparent", userSelect: "none" }) }}>{abierto ? x.t : x.t.replace(/[^\s]/g, "x")}</span>
    : <React.Fragment key={i}>{x.t}</React.Fragment>));
}

// Lo que quedó flojo en una tanda (fallado, en blanco o con duda): como mucho, los 20 artículos que más caen.
const MAX_FLOJAS = 20;
export const flojosDe = (sesion) => flojosDeSesion(sesion, PREGUNTA_POR_ID).sort((a, b) => UNIDAD.get(b).valor - UNIDAD.get(a).valor).slice(0, MAX_FLOJAS);
export const flojosDelDia = (state, iso) => flojosDe([...(state.sesiones || [])].reverse().find((x) => x.plan === iso && x.detalle));

const RAPIDAS = 10;

/* preset: { claves, titulo, planFecha } abre directamente una ronda (desde Inicio o desde un resultado).
   Con planFecha, al terminar queda hecho el paso 3 de ese día. */
export function Tarjetas({ state, persist, preset, clearPreset }) {
  const hoyIso = isoLocal(new Date());
  const nueva = (claves, titulo, planFecha = null) => ({ cola: [...claves], total: claves.length, titulo, planFecha, respuestas: {}, abierta: false });
  const [ronda, setRonda] = useState(() => (preset?.claves?.length ? nueva(preset.claves, preset.titulo, preset.planFecha) : null));
  const [resumen, setResumen] = useState(null);
  const [tema, setTema] = useState(null);
  React.useEffect(() => { if (preset) clearPreset(); }, []);
  const hechaHoy = (state.sesiones || []).some((s) => s.plan === hoyIso);
  const deHoy = (state.diario || {})[hoyIso]?.tarjetas ? [] : flojosDelDia(state, hoyIso);
  const rapidas = elegirTarjetas({ nucleo: state.nucleo, tarjetas: state.tarjetas, n: RAPIDAS, evitarHoy: !hechaHoy });

  const cerrar = (r) => {
    const n = Object.keys(r.respuestas).length;
    if (n) {
      let next = anotarTarjetas(state, r.respuestas);
      if (r.planFecha && !r.cola.length) next = { ...next, diario: recortarDiario({ ...(state.diario || {}), [r.planFecha]: { ...((state.diario || {})[r.planFecha] || {}), tarjetas: true } }) };
      persist(next);
      setResumen({ titulo: r.titulo, n, sabidas: Object.values(r.respuestas).filter(Boolean).length, no: Object.keys(r.respuestas).filter((k) => !r.respuestas[k]) });
    }
    setRonda(null); window.scrollTo({ top: 0 });
  };
  // La que no se sabe vuelve al final de la ronda hasta decirla bien; solo cuenta la primera respuesta.
  const contestar = (sabia) => {
    const [k, ...resto] = ronda.cola;
    const r = { ...ronda, cola: sabia ? resto : [...resto, k], abierta: false, respuestas: k in ronda.respuestas ? ronda.respuestas : { ...ronda.respuestas, [k]: sabia } };
    if (r.cola.length) setRonda(r); else cerrar(r);
  };

  if (ronda) {
    const u = UNIDAD.get(ronda.cola[0]);
    return (
      <Ficha codigo={`TARJETAS · quedan ${ronda.cola.length} de ${ronda.total}`} titulo={u.titulo}>
        <p style={{ ...pSmall, fontFamily: MONO, fontSize: 11 }}>{u.tema} · {u.norma}</p>
        <div onClick={() => setRonda({ ...ronda, abierta: true })} style={{ cursor: ronda.abierta ? "default" : "pointer", margin: "14px 0" }}>
          {(TARJETAS[u.clave] || []).map((t, i) => (
            <p key={i} style={{ fontFamily: SANS, fontSize: 16.5, lineHeight: 1.75, color: C.ink, margin: "0 0 14px" }}><Tapado trozos={partir(t)} abierto={ronda.abierta} /></p>
          ))}
        </div>
        {ronda.abierta ? (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button className="cta" style={{ ...ctaPrimary, flex: "1 1 130px" }} onClick={() => contestar(false)}>No la sabía</button>
            <button className="cta" style={{ ...ctaGhost, flex: "1 1 130px", borderColor: C.ok, color: C.ok }} onClick={() => contestar(true)}>La sabía entera</button>
          </div>
        ) : (
          <button className="cta" style={{ ...ctaPrimary, width: "100%" }} onClick={() => setRonda({ ...ronda, abierta: true })}>Destapar</button>
        )}
        <p style={{ ...pSmall, margin: "12px 0 0" }}>{ronda.abierta ? "Si te ha faltado un solo dato, cuenta como que no: vuelve al final de la ronda." : "Di en voz alta o apunta lo que falta antes de destapar."}</p>
        <button className="cta" style={{ ...ctaGhost, marginTop: 14, padding: "7px 12px", fontSize: 12 }} onClick={() => cerrar(ronda)}>Dejarlo aquí</button>
      </Ficha>
    );
  }

  const temas = temasConTarjetas();
  return (
    <div>
      {resumen && (
        <Ficha codigo="TARJETAS · HECHO" titulo={`${resumen.sabidas} de ${resumen.n} a la primera`}>
          {resumen.no.length > 0 ? (
            <>
              <p style={pSmall}>Estas no las sabías. Te saldrán en la próxima sesión, con pregunta:</p>
              {resumen.no.map((k) => <p key={k} style={{ ...pSmall, color: C.ink }}><b>{UNIDAD.get(k).titulo}</b> · {UNIDAD.get(k).norma}</p>)}
            </>
          ) : <p style={{ ...pSmall, margin: 0 }}>Todas a la primera.</p>}
        </Ficha>
      )}
      <Ficha codigo="TARJETAS" titulo="Decir el dato sin opciones">
        <p style={p}>Cada tarjeta es un artículo del núcleo con los datos tapados: los mismos que el tribunal cambia para hacer las opciones falsas.</p>
        <div style={{ display: "grid", gap: 8 }}>
          {deHoy.length > 0 && <button className="cta" style={ctaPrimary} onClick={() => setRonda(nueva(shuffle(deHoy), "Lo flojo de hoy", hoyIso))}>Lo flojo de la sesión de hoy ({deHoy.length}) →</button>}
          <button className="cta" style={deHoy.length ? ctaGhost : ctaPrimary} disabled={!rapidas.length} onClick={() => setRonda(nueva(shuffle(rapidas), "Rápidas"))}>{rapidas.length ? `Rápidas: ${rapidas.length} de las que más te cuestan →` : "Rápidas: aún no hay"}</button>
        </div>
        <p style={{ ...pSmall, margin: "10px 0 0" }}>{rapidas.length ? "Las rápidas sirven para cualquier rato suelto: el bus, una cola, antes de dormir. No salen las que hoy te tocan en el test." : "Las rápidas salen de los artículos que ya has empezado en las sesiones. También puedes elegir un tema."}</p>
      </Ficha>
      <Ficha codigo="POR TEMA" titulo="Tarjetas de un tema">
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
          {temas.sort((a, b) => (a[0] === b[0] ? +a.slice(1) - +b.slice(1) : a[0] === "G" ? -1 : 1)).map((t) => <Chip key={t} on={tema === t} onClick={() => setTema(tema === t ? null : t)}>{t}</Chip>)}
        </div>
        {tema && (() => {
          const claves = tarjetasDeTema(tema);
          return (
            <>
              <Label>{tema} · {temaTitulo(tema)}</Label>
              <p style={pSmall}>{claves.map((k) => `${empezada((state.nucleo || {})[k]) ? "" : "(sin empezar) "}${UNIDAD.get(k).titulo}`).join(" · ")}</p>
              <button className="cta" style={ctaPrimary} onClick={() => setRonda(nueva(claves, tema))}>{claves.length === 1 ? "Hacer la tarjeta →" : `Hacer las ${claves.length} tarjetas →`}</button>
            </>
          );
        })()}
      </Ficha>
    </div>
  );
}
