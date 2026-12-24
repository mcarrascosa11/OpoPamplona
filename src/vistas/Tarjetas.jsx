import React, { useState, useMemo, useEffect } from "react";
import { temaTitulo } from "../data/temas.js";
import { UNIDAD, empezada } from "../lib/nucleo.js";
import { TARJETAS, partir, elegirTarjetas, tarjetasDeTema, temasConTarjetas, flojosDeSesion, anotarTarjetas } from "../lib/tarjetas.js";
import { isoLocal } from "../lib/plan.js";
import { C, MONO, SANS, PREGUNTA_POR_ID, recortarDiario, shuffle, Ficha, Chip, Label, p, pSmall, ctaPrimary, ctaGhost } from "../base.jsx";

// Texto con huecos: tapados se ve una caja del ancho de lo que falta; al destapar, el dato en negrita.
// sabidos (opcional): números de los huecos que ya se han acertado, que se ven siempre.
export function Tapado({ trozos, abierto, sabidos = null }) {
  return trozos.map((x, i) => {
    if (!x.hueco) return <React.Fragment key={i}>{x.t}</React.Fragment>;
    const visto = abierto || !!sabidos?.has(x.n);
    return <span key={i} aria-label={visto ? undefined : "hueco"} style={{ fontWeight: 700, borderRadius: 3, padding: "0 3px", margin: "0 1px", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone", ...(visto ? { background: C.okSoft, color: C.ink } : { background: C.hair, color: "transparent", userSelect: "none" }) }}>{visto ? x.t : x.t.replace(/[^\s]/g, "x")}</span>;
  });
}

// Lo que quedó flojo en una tanda (fallado, en blanco o con duda): como mucho, los 20 artículos que más caen.
const MAX_FLOJAS = 20;
export const flojosDe = (sesion) => flojosDeSesion(sesion, PREGUNTA_POR_ID).sort((a, b) => UNIDAD.get(b).valor - UNIDAD.get(a).valor).slice(0, MAX_FLOJAS);
export const flojosDelDia = (state, iso) => flojosDe([...(state.sesiones || [])].reverse().find((x) => x.plan === iso && x.detalle));

const RAPIDAS = 10;

// Cómo se rellenan los huecos: eligiendo entre tres o de memoria. Se recuerda en este navegador.
const CLAVE_MODO = "opo-tarjetas-de-memoria";
const leerModo = () => { try { return localStorage.getItem(CLAVE_MODO) === "1"; } catch { return false; } };

// Ronda a medias: se guarda en este navegador a cada dato, para seguirla si se cierra la app. Vale para ese día
// (al siguiente, lo fallado ya lo pregunta el test).
const CLAVE_RONDA = "opo-tarjetas-en-curso";
export const leerRonda = () => {
  try {
    const r = JSON.parse(localStorage.getItem(CLAVE_RONDA) || "null");
    return r && r.dia === isoLocal(new Date()) && r.cola?.length && r.cola.every((k) => UNIDAD.has(k)) ? r : null;
  } catch { return null; }
};
const guardarRonda = (r) => { try { r ? localStorage.setItem(CLAVE_RONDA, JSON.stringify(r)) : localStorage.removeItem(CLAVE_RONDA); } catch {} };

// Una tarjeta. Con opciones se va hueco a hueco y se corrige sola; de memoria, se destapa y dices si la sabías.
// sabidos: huecos que ya se acertaron en esta ronda; salen puestos y solo se preguntan los demás.
function Carta({ clave, quedan, total, sabidos, anotarDato, contestar, dejar }) {
  const u = UNIDAD.get(clave);
  const [deMemoria, setDeMemoria] = useState(leerModo);
  const [abierta, setAbierta] = useState(false);
  const [previos, setPrevios] = useState(() => new Set(sabidos)); // los acertados antes de abrir la tarjeta
  const [elegidas, setElegidas] = useState([]); // lo elegido en cada hueco pendiente, en orden
  const { frases, huecos } = useMemo(() => {
    const huecos = [];
    const frases = (TARJETAS[clave] || []).map((t) => partir(t).map((x) => (x.hueco ? { ...x, n: huecos.push({ bien: x.t, opciones: shuffle(x.opciones) }) - 1 } : x)));
    return { frases, huecos };
  }, [clave]);
  const cambiarModo = () => {
    try { localStorage.setItem(CLAVE_MODO, deMemoria ? "0" : "1"); } catch {}
    setPrevios(new Set(sabidos)); setDeMemoria(!deMemoria); setAbierta(false); setElegidas([]);
  };
  const pendientes = huecos.map((_, n) => n).filter((n) => !previos.has(n));
  const actual = pendientes[elegidas.length]; // hueco que toca; undefined si ya están todos
  const mal = elegidas.filter((x, i) => x !== huecos[pendientes[i]].bien).length;
  const terminada = !deMemoria && actual === undefined;
  const elegir = (o) => { anotarDato(actual, o === huecos[actual].bien); setElegidas([...elegidas, o]); };
  const caja = { borderRadius: 4, padding: "1px 6px", margin: "0 1px", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" };
  // Los huecos sin contestar son todos igual de anchos, para que el tamaño no dé pistas.
  const hueco = (x) => {
    const orden = pendientes.indexOf(x.n);
    if (orden === -1) return <span style={{ color: C.ok, fontWeight: 700 }}>{x.t}</span>; // acertado en una vuelta anterior
    if (orden > elegidas.length) return <span aria-label="hueco" style={{ ...caja, background: C.hair, color: "transparent", userSelect: "none" }}>xxxxx</span>;
    if (x.n === actual) return <span aria-label="hueco que toca" style={{ ...caja, border: `2px solid ${C.red}`, color: C.red, fontFamily: MONO, fontWeight: 700, padding: "0 12px" }}>?</span>;
    const ok = elegidas[orden] === x.t;
    return <>{!ok && <s style={{ color: C.red, marginRight: 3 }}>{elegidas[orden]}</s>}<span style={{ ...caja, background: C.okSoft, color: ok ? C.ok : C.ink, fontWeight: 700 }}>{x.t}</span></>;
  };
  return (
    <Ficha codigo={`TARJETAS · quedan ${quedan} de ${total}`} titulo={u.titulo}>
      <p style={{ ...pSmall, fontFamily: MONO, fontSize: 11 }}>{u.tema} · {u.norma}</p>
      <div style={{ margin: "14px 0" }}>
        {frases.map((f, i) => (
          <p key={i} style={{ fontFamily: SANS, fontSize: 16.5, lineHeight: 1.85, color: C.ink, margin: "0 0 14px" }}>
            {deMemoria ? <Tapado trozos={f} abierto={abierta} sabidos={previos} /> : f.map((x, j) => <React.Fragment key={j}>{x.hueco ? hueco(x) : x.t}</React.Fragment>)}
          </p>
        ))}
      </div>
      {deMemoria && !abierta && <button className="cta" style={{ ...ctaPrimary, width: "100%" }} onClick={() => setAbierta(true)}>Destapar</button>}
      {deMemoria && abierta && (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button className="cta" style={{ ...ctaPrimary, flex: "1 1 130px" }} onClick={() => contestar(false)}>No la sabía</button>
          <button className="cta" style={{ ...ctaGhost, flex: "1 1 130px", borderColor: C.ok, color: C.ok }} onClick={() => contestar(true)}>La sabía entera</button>
        </div>
      )}
      {!deMemoria && !terminada && (
        <div role="group" aria-label={`Opciones del dato ${elegidas.length + 1} de ${pendientes.length}`} style={{ display: "grid", gap: 8, gridTemplateColumns: huecos[actual].opciones.every((o) => o.length <= 10) ? `repeat(${huecos[actual].opciones.length}, minmax(0, 1fr))` : "repeat(auto-fit, minmax(230px, 1fr))" }}>
          {huecos[actual].opciones.map((o) => (
            <button key={`${actual}-${o}`} className="opt opcion-hueco" onClick={() => elegir(o)}
              style={{ minHeight: 48, padding: "10px 12px", borderRadius: 4, border: `1.5px solid ${C.hair}`, background: C.card, color: C.ink, cursor: "pointer", fontFamily: SANS, fontSize: 15, fontWeight: 600, lineHeight: 1.35 }}>{o}</button>
          ))}
        </div>
      )}
      {terminada && <button className="cta" style={{ ...ctaPrimary, width: "100%" }} onClick={() => contestar(!mal)}>{quedan === 1 && !mal ? "Terminar" : "Siguiente →"}</button>}
      <p style={{ ...pSmall, margin: "12px 0 0" }}>
        {deMemoria ? (abierta ? "Si te ha faltado un solo dato, cuenta como que no: vuelve al final de la ronda." : "Di en voz alta o apunta lo que falta antes de destapar.")
          : terminada ? (!mal ? "Entera." : `Vuelve al final de la ronda, solo con ${mal === 1 ? "el dato fallado" : `los ${mal} datos fallados`}.`)
          : `${previos.size ? `Solo lo que te falta: dato` : "Dato"} ${elegidas.length + 1} de ${pendientes.length}. Piénsalo antes de mirar las opciones.`}
      </p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
        <button className="cta" style={{ ...ctaGhost, padding: "7px 12px", fontSize: 12 }} onClick={dejar}>Dejarlo aquí</button>
        <button className="cta" style={{ ...ctaGhost, padding: "7px 12px", fontSize: 12, borderColor: C.hair, color: C.ink2 }} onClick={cambiarModo}>{deMemoria ? "Con opciones" : "De memoria, sin opciones"}</button>
      </div>
    </Ficha>
  );
}

/* preset: { claves, titulo, planFecha } abre directamente una ronda (desde Inicio o desde un resultado).
   Con planFecha, al terminar queda hecho el paso 3 de ese día. */
export function Tarjetas({ state, persist, preset, clearPreset }) {
  const hoyIso = isoLocal(new Date());
  // respuestas: si se supo a la primera; sabidos: huecos ya acertados de cada tarjeta; anotadas: las ya guardadas en el progreso.
  const nueva = (claves, titulo, planFecha = null) => ({ dia: hoyIso, claves: [...claves].sort(), cola: [...claves], total: claves.length, titulo, planFecha, respuestas: {}, sabidos: {}, anotadas: [], vuelta: 0 });
  const mismas = (r, claves) => !!r && r.claves.join() === [...claves].sort().join();
  const [ronda, setRondaSolo] = useState(() => {
    if (!preset?.claves?.length) return null;
    const aMedias = leerRonda();
    return mismas(aMedias, preset.claves) ? aMedias : nueva(preset.claves, preset.titulo, preset.planFecha);
  });
  const setRonda = (r) => { guardarRonda(r); setRondaSolo(r); };
  const [resumen, setResumen] = useState(null);
  const [tema, setTema] = useState(null);
  useEffect(() => { if (preset) clearPreset(); }, []);
  const hechaHoy = (state.sesiones || []).some((s) => s.plan === hoyIso);
  const deHoy = (state.diario || {})[hoyIso]?.tarjetas ? [] : flojosDelDia(state, hoyIso);
  const rapidas = elegirTarjetas({ nucleo: state.nucleo, tarjetas: state.tarjetas, n: RAPIDAS, evitarHoy: !hechaHoy });

  // Al terminar o al dejarla se guardan en el progreso las tarjetas contestadas. Si se deja a medias, la ronda se
  // conserva para seguir por donde iba.
  const cerrar = (r) => {
    const n = Object.keys(r.respuestas).length;
    if (n) {
      let next = anotarTarjetas(state, Object.fromEntries(Object.entries(r.respuestas).filter(([k]) => !r.anotadas.includes(k))));
      if (r.planFecha && !r.cola.length) next = { ...next, diario: recortarDiario({ ...(state.diario || {}), [r.planFecha]: { ...((state.diario || {})[r.planFecha] || {}), tarjetas: true } }) };
      persist(next);
      setResumen({ titulo: r.titulo, aMedias: !!r.cola.length, n, sabidas: Object.values(r.respuestas).filter(Boolean).length, no: Object.keys(r.respuestas).filter((k) => !r.respuestas[k]) });
    }
    guardarRonda(r.cola.length ? { ...r, anotadas: Object.keys(r.respuestas) } : null);
    setRondaSolo(null); window.scrollTo({ top: 0 });
  };
  // Cada dato se guarda en cuanto se contesta: el acertado ya no se vuelve a pedir en la ronda.
  const anotarDato = (n, ok) => {
    const k = ronda.cola[0];
    setRonda(ok ? { ...ronda, sabidos: { ...ronda.sabidos, [k]: [...(ronda.sabidos[k] || []), n] } }
      : { ...ronda, respuestas: { ...ronda.respuestas, [k]: false } });
  };
  // La que no se sabe vuelve al final de la ronda hasta decirla bien; solo cuenta la primera respuesta.
  const contestar = (sabia) => {
    const [k, ...resto] = ronda.cola;
    const r = { ...ronda, cola: sabia ? resto : [...resto, k], vuelta: ronda.vuelta + 1, respuestas: k in ronda.respuestas ? ronda.respuestas : { ...ronda.respuestas, [k]: sabia } };
    if (r.cola.length) setRonda(r); else cerrar(r);
  };

  if (ronda) {
    return <Carta key={`${ronda.cola[0]}-${ronda.vuelta}`} clave={ronda.cola[0]} quedan={ronda.cola.length} total={ronda.total} sabidos={ronda.sabidos[ronda.cola[0]] || []} anotarDato={anotarDato} contestar={contestar} dejar={() => cerrar(ronda)} />;
  }

  const temas = temasConTarjetas();
  const aMedias = leerRonda();
  return (
    <div>
      {resumen && (
        <Ficha codigo={resumen.aMedias ? "TARJETAS · A MEDIAS" : "TARJETAS · HECHO"} titulo={`${resumen.sabidas} de ${resumen.n} a la primera`}>
          {resumen.no.length > 0 ? (
            <>
              <p style={pSmall}>Estas no las sabías. Te saldrán en la próxima sesión, con pregunta:</p>
              {resumen.no.map((k) => <p key={k} style={{ ...pSmall, color: C.ink }}><b>{UNIDAD.get(k).titulo}</b> · {UNIDAD.get(k).norma}</p>)}
            </>
          ) : <p style={{ ...pSmall, margin: 0 }}>Todas a la primera.</p>}
        </Ficha>
      )}
      <Ficha codigo="TARJETAS" titulo="El dato que falta">
        <p style={p}>Cada tarjeta es un artículo del núcleo sin sus datos clave: los mismos que el tribunal cambia para hacer las opciones falsas. En cada hueco eliges entre tres; cuando te salgan solas, prueba a decirlas de memoria (se cambia en la propia tarjeta).</p>
        <div style={{ display: "grid", gap: 8 }}>
          {aMedias && <button className="cta" style={ctaPrimary} onClick={() => setRonda(aMedias)}>Seguir donde lo dejaste ({aMedias.cola.length === 1 ? "queda 1" : `quedan ${aMedias.cola.length}`}) →</button>}
          {deHoy.length > 0 && !mismas(aMedias, deHoy) && <button className="cta" style={aMedias ? ctaGhost : ctaPrimary} onClick={() => setRonda(nueva(shuffle(deHoy), "Lo flojo de hoy", hoyIso))}>Lo flojo de la sesión de hoy ({deHoy.length}) →</button>}
          <button className="cta" style={deHoy.length || aMedias ? ctaGhost : ctaPrimary} disabled={!rapidas.length} onClick={() => setRonda(nueva(shuffle(rapidas), "Rápidas"))}>{rapidas.length ? `Rápidas: ${rapidas.length} de las que más te cuestan →` : "Rápidas: aún no hay"}</button>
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
