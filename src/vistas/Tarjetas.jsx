import React, { useState, useMemo, useEffect } from "react";
import { temaTitulo } from "../data/temas.js";
import { UNIDAD, empezada } from "../lib/nucleo.js";
import { TARJETAS, SABIDO, partir, numDatos, frasesFalladas, datosTarjeta, datosPuestos, quedaAlgo, datosSabidos, elegirTarjetas, tarjetasDeTema, temasConTarjetas, flojosDeSesion, anotarTarjetas } from "../lib/tarjetas.js";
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
export const flojosDe = (sesion, state) => flojosDeSesion(sesion, PREGUNTA_POR_ID, state.tarjetas).sort((a, b) => UNIDAD.get(b).valor - UNIDAD.get(a).valor).slice(0, MAX_FLOJAS);
// Las que ya te sabes enteras no se repiten.
export const conAlgoQuePreguntar = (claves, state) => claves.filter((k) => quedaAlgo(k, state.tarjetas?.[k]));
export const flojosDelDia = (state, iso) => conAlgoQuePreguntar(flojosDe([...(state.sesiones || [])].reverse().find((x) => x.plan === iso && x.detalle), state), state);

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
  // respuestas: si se supo a la primera; sabidos: huecos ya acertados de cada tarjeta; primeros: cómo salió cada hueco
  // la primera vez que se preguntó (true o false); puestos: huecos que ya se sabían y no se preguntan; antes: cómo iba cada
  // dato al empezar (lib/tarjetas.js); anotadas: las ya guardadas en el progreso. todo: preguntar también lo sabido.
  const nueva = (claves, titulo, planFecha = null, todo = false) => {
    const puestos = Object.fromEntries(claves.map((k) => [k, todo ? [] : datosPuestos(k, state.tarjetas?.[k])]));
    return {
      dia: hoyIso, claves: [...claves].sort(), cola: [...claves], total: claves.length, titulo, planFecha, respuestas: {}, primeros: {}, anotadas: [], vuelta: 0,
      puestos, sabidos: puestos, antes: Object.fromEntries(claves.map((k) => [k, datosTarjeta(k, state.tarjetas?.[k])])),
    };
  };
  // ¿La ronda a medias es la de estas tarjetas? Puede tener más: las que ya se han sabido en ella dejan de estar flojas.
  const mismas = (r, claves) => !!r && claves.every((k) => r.claves.includes(k)) && (r.claves.length === claves.length || r.planFecha === hoyIso);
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
      let next = anotarTarjetas(state, Object.fromEntries(Object.entries(r.respuestas).filter(([k]) => !r.anotadas.includes(k))),
        Object.fromEntries(Object.keys(r.respuestas).filter((k) => r.antes?.[k]).map((k) => [k, { antes: r.antes[k], primeros: r.primeros?.[k] }])));
      if (r.planFecha && !r.cola.length) next = { ...next, diario: recortarDiario({ ...(state.diario || {}), [r.planFecha]: { ...((state.diario || {})[r.planFecha] || {}), tarjetas: true } }) };
      persist(next);
      const primeros = r.primeros || {}, datos = Object.values(primeros).flatMap((x) => Object.values(x));
      const fijados = Object.entries(r.antes || {}).reduce((s, [k, x]) => s + datosTarjeta(k, next.tarjetas[k]).d.filter((v, i) => v > x.d[i] && v >= SABIDO).length, 0);
      setResumen({
        aMedias: !!r.cola.length, n, fijados, sabidas: Object.values(r.respuestas).filter(Boolean).length,
        datos: datos.length, bien: datos.filter(Boolean).length,
        no: Object.keys(r.respuestas).filter((k) => !r.respuestas[k]).map((k) => ({ k, mal: Object.values(primeros[k] || {}).filter((x) => !x).length, de: numDatos(k) - (r.puestos?.[k]?.length || 0), frases: frasesFalladas(k, (i) => primeros[k]?.[i] === false) })),
      });
    }
    guardarRonda(r.cola.length ? { ...r, anotadas: Object.keys(r.respuestas) } : null);
    setRondaSolo(null); window.scrollTo({ top: 0 });
  };
  // Cada dato se guarda en cuanto se contesta: el acertado ya no se vuelve a pedir en la ronda.
  const anotarDato = (n, ok) => {
    const k = ronda.cola[0], antes = ronda.primeros?.[k] || {};
    const r = { ...ronda, primeros: { ...ronda.primeros, [k]: n in antes ? antes : { ...antes, [n]: ok } } };
    setRonda(ok ? { ...r, sabidos: { ...r.sabidos, [k]: [...(r.sabidos[k] || []), n] } } : { ...r, respuestas: { ...r.respuestas, [k]: false } });
  };
  // La que no se sabe vuelve al final de la ronda hasta decirla bien; solo cuenta la primera respuesta.
  const contestar = (sabia) => {
    const [k, ...resto] = ronda.cola;
    // Dicha entera de memoria a la primera: cuentan todos sus datos. Si no se sabía, no se sabe cuáles fallaron.
    const primeros = sabia && !(k in ronda.respuestas) ? { ...ronda.primeros, [k]: { ...Object.fromEntries(Array.from({ length: numDatos(k) }, (_, i) => [i, true]).filter(([i]) => !ronda.puestos?.[k]?.includes(i))), ...ronda.primeros?.[k] } } : ronda.primeros;
    const r = { ...ronda, primeros, cola: sabia ? resto : [...resto, k], vuelta: ronda.vuelta + 1, respuestas: k in ronda.respuestas ? ronda.respuestas : { ...ronda.respuestas, [k]: sabia } };
    if (r.cola.length) setRonda(r); else cerrar(r);
  };

  if (ronda) {
    return <Carta key={`${ronda.cola[0]}-${ronda.vuelta}`} clave={ronda.cola[0]} quedan={ronda.cola.length} total={ronda.total} sabidos={ronda.sabidos[ronda.cola[0]] || []} anotarDato={anotarDato} contestar={contestar} dejar={() => cerrar(ronda)} />;
  }

  const temas = temasConTarjetas();
  const aMedias = leerRonda(), sabidos = datosSabidos(state.tarjetas);
  return (
    <div>
      {resumen && (
        <Ficha codigo={resumen.aMedias ? "TARJETAS · A MEDIAS" : "TARJETAS · HECHO"} titulo={resumen.datos && resumen.no.every((x) => x.mal) ? `${resumen.bien} de ${resumen.datos} datos a la primera` : `${resumen.sabidas} de ${resumen.n} tarjetas a la primera`}>
          {resumen.fijados > 0 && <p style={{ ...p, color: C.ok, fontWeight: 600 }}>{resumen.fijados === 1 ? "1 dato más que ya te sabes: desde ahora sale puesto." : `${resumen.fijados} datos más que ya te sabes: desde ahora salen puestos.`}</p>}
          {resumen.no.length > 0 ? (
            <>
              <p style={pSmall}>{resumen.sabidas ? `${resumen.sabidas === 1 ? "1 tarjeta entera" : `${resumen.sabidas} tarjetas enteras`} de ${resumen.n}. ` : ""}Esto es lo que has fallado. Vuelve en la próxima sesión, con pregunta:</p>
              {resumen.no.map(({ k, mal, de, frases }) => (
                <div key={k} style={{ padding: "9px 0", borderTop: `1px solid ${C.hair}` }}>
                  <p style={{ ...pSmall, color: C.ink, margin: 0 }}><b>{UNIDAD.get(k).titulo}</b>{mal > 0 && <> <span style={{ color: C.ink2, whiteSpace: "nowrap" }}>· {mal === 1 ? "1 fallo" : `${mal} fallos`} en {de} datos</span></>}</p>
                  {frases.map((f, i) => <p key={i} style={{ ...pSmall, margin: "4px 0 0", lineHeight: 1.6 }}>{f.map((x, j) => (x.mal ? <b key={j} style={{ color: C.ok }}>{x.t}</b> : <React.Fragment key={j}>{x.t}</React.Fragment>))}</p>)}
                </div>
              ))}
            </>
          ) : <p style={{ ...pSmall, margin: 0 }}>Todas a la primera.</p>}
        </Ficha>
      )}
      <Ficha codigo="TARJETAS" titulo="El dato que falta">
        <p style={p}>Cada tarjeta es un artículo del núcleo sin sus datos clave: los mismos que el tribunal cambia para hacer las opciones falsas. En cada hueco eliges entre tres; cuando te salgan solas, prueba a decirlas de memoria (se cambia en la propia tarjeta).</p>
        <p style={pSmall}>Un dato acertado a la primera dos días distintos ya no se te pregunta: sale puesto, y se repasa a las dos semanas. {sabidos > 0 && <b style={{ color: C.ink }}>{sabidos === 1 ? "Ya llevas 1 dato aprendido." : `Ya llevas ${sabidos} datos aprendidos.`}</b>}</p>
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
          const claves = tarjetasDeTema(tema), faltan = conAlgoQuePreguntar(claves, state);
          return (
            <>
              <Label>{tema} · {temaTitulo(tema)}</Label>
              <p style={pSmall}>{claves.map((k) => `${empezada((state.nucleo || {})[k]) ? "" : "(sin empezar) "}${UNIDAD.get(k).titulo}`).join(" · ")}</p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {faltan.length > 0 && <button className="cta" style={ctaPrimary} onClick={() => setRonda(nueva(faltan, tema))}>{faltan.length === 1 ? "Lo que te falta: 1 tarjeta →" : `Lo que te falta: ${faltan.length} tarjetas →`}</button>}
                <button className="cta" style={faltan.length ? ctaGhost : ctaPrimary} onClick={() => setRonda(nueva(claves, tema, null, true))}>{claves.length === 1 ? "La tarjeta entera" : `Las ${claves.length} enteras`}</button>
              </div>
            </>
          );
        })()}
      </Ficha>
    </div>
  );
}
