import React, { useState, useMemo } from "react";
import { NOTAS_NAVARRA, NOTA_ARRIBA, puestoNavarra } from "../data/notasNavarra.js";
import { temaTitulo } from "../data/temas.js";
import { REPARTO_PAMPLONA } from "../data/reparto.js";
import { resumenCajas, NIVELES_SEGURIDAD } from "../lib/repaso.js";
import { NUCLEO, superada, empezada, PARA_SUPERAR, resumenNucleo, UNIDAD, unidadDe } from "../lib/nucleo.js";
import { isoLocal } from "../lib/plan.js";
import { esPreguntaActiva, TODAS_ACTIVAS, FUERA_NUCLEO, PREGUNTA_POR_ID, rendimiento, C, MONO, SANS, defaultState, netasDe, fmtNum, TITULO_SIMULACRO_PAMPLONA, Ficha, Stat, Label, p, pSmall, ctaPrimary, ctaGhost } from "../base.jsx";
import { BarraNucleo } from "./Inicio.jsx";
import { RevisionTanda } from "./Revision.jsx";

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
      {ultimo && <text x={X(puntos.length - 1)} y={Y(ultimo.valor) - 10} textAnchor="end" style={{ fill: C.ink, fontFamily: MONO, fontSize: 15, fontWeight: 700 }}>{formato(ultimo.valor)}</text>}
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
    const st = rendimiento(state, t);
    const r = st.v >= 5 ? (st.a - st.f / 3) / st.v : media;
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
        La estimación aplica tu acierto y tus fallos recientes de cada tema al reparto del examen de Pamplona. Corte: 15. En el test del Gobierno de Navarra de marzo de 2026 ({NOTAS_NAVARRA.length} personas), con {fmtNum(NOTA_ARRIBA)} se quedaba entre los nueve primeros{ultimoSim ? `; con la nota de tu último simulacro, en el puesto ${puestoNavarra(nota30(ultimoSim))}` : ""}. Era otro examen: sirve de referencia, no de predicción.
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
          <LineaEvolucion puntos={sims.map((s) => ({ etiqueta: fechaCorta(isoLocal(new Date(s.fecha))), valor: nota30(s) }))} max={30} refs={[{ valor: 15, texto: "corte" }, { valor: NOTA_ARRIBA, texto: "arriba" }]} formato={(v) => fmtNum(v, v % 1 ? 1 : 0)} color={C.red} />
        </>
      )}
      <Label style={{ marginTop: 14 }}>Porcentaje de acierto por día</Label>
      <LineaEvolucion puntos={dias.map((d) => ({ etiqueta: fechaCorta(d.d), valor: pct(d) }))} max={100} formato={(v) => `${Math.round(v)} %`} color={C.ink} />
      <p style={{ ...pSmall, marginTop: 6 }}>Las sesiones de hoy empiezan por lo que fallaste, así que su acierto sale más bajo que el de un simulacro.</p>
    </Ficha>
  );
}

export function Progreso({ state, persist, abrirSesion }) {
  const entradas = Object.entries(state.temas).map(([k, t]) => {
    const r = rendimiento(state, k);
    return { k, ...t, pct: r.v ? Math.round(r.pct * 100) : 0, total: t.vistas ? Math.round((t.aciertos / t.vistas) * 100) : 0, reciente: r.reciente };
  }).sort((a, b) => a.pct - b.pct);
  const flojos = entradas.filter((e) => e.vistas >= 3 && e.pct < 60);
  const reset = async () => { if (window.confirm("¿Borrar todo el progreso (test y supuestos)? No se puede deshacer.")) await persist(defaultState()); };

  // Preguntas del examen que se escaparían en cada tema: las que caen según el reparto
  // estimado × la parte que no aciertas. Solo con 5 o más preguntas contestadas del tema.
  const MIN_VISTAS = 5;
  const porTema = Object.entries(REPARTO_PAMPLONA).filter(([, n]) => n > 0).map(([t, n]) => {
    const { v: vistas, pct: acierto } = rendimiento(state, t);
    return { t, n, vistas, acierto, escapan: acierto === null ? null : n * (1 - acierto) };
  });
  const perdidas = porTema.filter((x) => x.vistas >= MIN_VISTAS).sort((a, b) => b.escapan - a.escapan).slice(0, 12);
  const maxEscapan = Math.max(0.01, ...perdidas.map((x) => x.escapan));
  const sinDatos = porTema.filter((x) => x.vistas < MIN_VISTAS && x.n >= 2).sort((a, b) => b.n - a.n);
  const idsFuera = useMemo(() => new Set(FUERA_NUCLEO.map((q) => q.id)), []);
  const cajas = resumenCajas(state.preguntas, state.falladas, idsFuera);
  // Artículos del núcleo empezados y sin superar que más se fallan.
  const cuestan = NUCLEO.map((u) => ({ u, reg: (state.nucleo || {})[u.clave] })).filter((x) => empezada(x.reg) && !superada(x.reg) && x.reg.f > 0)
    .sort((x, y) => y.reg.f * (y.u.valor + 0.15) - x.reg.f * (x.u.valor + 0.15));

  // Informe en texto para pegarlo en el chat con Claude y que prepare preguntas sobre los fallos.
  const [informe, setInforme] = useState("");
  const [copiado, setCopiado] = useState(null);
  const generarInforme = () => {
    const mapa = new Map(TODAS_ACTIVAS.map((q) => [q.id, q]));
    const lineas = [`INFORME DE FALLOS · OpoPamplona · ${new Date().toLocaleDateString("es-ES")}`];
    const ses = state.sesiones || [];
    const nu = resumenNucleo(state.nucleo);
    lineas.push(`Tandas guardadas: ${ses.length} · núcleo: ${nu.superadas} superados, ${nu.enMarcha} en marcha y ${nu.sinEmpezar} por empezar de ${nu.total} · fallos fuera del núcleo: ${cajas.enRepaso}`);
    const sims = ses.filter((s) => s.titulo === TITULO_SIMULACRO_PAMPLONA).map((s) => fmtNum(netasDe(s)));
    if (sims.length) lineas.push(`Simulacros Pamplona (netas): ${sims.join(" · ")}`);
    const cf = state.confianza || {};
    const seg = NIVELES_SEGURIDAD.filter((n) => cf[n.id]).map((n) => `${n.nombre} ${cf[n.id].aciertos}✓/${cf[n.id].fallos}✗`);
    if (seg.length) lineas.push(`Seguridad: ${seg.join(" · ")}`);
    const rf = realesFrenteApp(state.preguntas);
    lineas.push(`Acierto en exámenes reales: ${pctDe(rf.reales) ?? "-"}% (${rf.reales.a}✓/${rf.reales.f}✗ de ${rf.reales.v}) · en preguntas de la app: ${pctDe(rf.app) ?? "-"}% (${rf.app.a}✓/${rf.app.f}✗ de ${rf.app.v})`);
    lineas.push("", "TEMAS · contestadas · % acierto total · % acierto reciente · preguntas en el reparto");
    entradas.map((e) => ({ ...e, n: REPARTO_PAMPLONA[e.k] || 0 }))
      .sort((a, b) => b.n * (100 - b.pct) - a.n * (100 - a.pct))
      .forEach((x) => lineas.push(`${x.k} · ${x.vistas || 0} · ${x.total}% · ${x.reciente ? `${x.pct}%` : "-"} · ${x.n}`));
    lineas.push("", "ARTÍCULOS DEL NÚCLEO QUE MÁS CUESTAN · clave · fallos/veces · aciertos seguidos · título");
    cuestan.slice(0, 40).forEach(({ u, reg }) => lineas.push(`${u.clave} · ${reg.f}/${reg.v} · ${reg.a} · ${u.titulo}`));
    // Artículos sin superar que ya no tienen ninguna pregunta por ver: son los que necesitan preguntas nuevas.
    const agotados = NUCLEO.filter((u) => {
      const reg = (state.nucleo || {})[u.clave];
      return empezada(reg) && !superada(reg) && TODAS_ACTIVAS.every((q) => unidadDe(q) !== u.clave || (state.preguntas?.[q.id]?.vistas || 0) > 0);
    }).sort((x, y) => y.valor - x.valor);
    lineas.push("", "ARTÍCULOS SIN PREGUNTAS POR VER · clave · título");
    agotados.slice(0, 30).forEach((u) => lineas.push(`${u.clave} · ${u.titulo}`));
    const malTarjeta = Object.entries(state.tarjetas || {}).filter(([k, t]) => t.f > 0 && UNIDAD.has(k)).sort((x, y) => y[1].f - x[1].f);
    if (malTarjeta.length) lineas.push("", "TARJETAS QUE NO SABE · clave · no sabidas/veces", ...malTarjeta.slice(0, 20).map(([k, t]) => `${k} · ${t.f}/${t.v}`));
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
        <p style={p}>Preguntas del examen que se te escaparían en cada tema: las que caen según el reparto estimado de Pamplona por la parte que fallas o dejas en blanco en tus últimas 30 respuestas del tema. Arriba, lo que más te cuesta.</p>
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

      <Ficha codigo="NÚCLEO" titulo={`Los ${NUCLEO.length} artículos que más caen`}>
        <BarraNucleo nucleo={state.nucleo} />
        <p style={{ ...pSmall, marginTop: 10 }}>Son los artículos que se repiten en los exámenes de Navarra y las reglas propias de Pamplona: unas {Math.round(NUCLEO.reduce((sum, u) => sum + u.valor, 0))} de las 100 preguntas del examen. Un acierto seguro vuelve a los 3 y 7 días; con duda, antes. Con {PARA_SUPERAR} aciertos en días distintos y sin fallos pendientes, el artículo queda superado y solo vuelve de vez en cuando. Un fallo, un blanco o un acierto a ciegas vuelve al día siguiente.</p>
        {cuestan.length > 0 && (
          <>
            <Label style={{ marginTop: 14 }}>Los que más te cuestan</Label>
            <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 6, marginBottom: 12 }}>
              {cuestan.slice(0, 12).map(({ u, reg }) => (
                <div key={u.clave} style={{ display: "flex", justifyContent: "space-between", gap: 10, borderBottom: `1px solid ${C.hair}`, paddingBottom: 6 }}>
                  <span style={{ ...pSmall, margin: 0, minWidth: 0 }}><b style={{ color: C.ink }}>{u.titulo}</b><br />{u.tema} · {u.norma}</span>
                  <span style={{ fontFamily: MONO, fontSize: 12, color: C.red, flexShrink: 0 }}>{reg.f} de {reg.v} mal</span>
                </div>
              ))}
            </div>
          </>
        )}
        <p style={pSmall}>Fuera del núcleo tienes {cajas.enRepaso} fallos aparcados: solo salen para completar una sesión, en el simulacro y en «Repasar mis fallos» (en «Más modos»).</p>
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
                <p style={{ ...pSmall, margin: 0 }}>Temas por debajo del 60%: {flojos.map((f) => f.k).join(", ")}.</p>
              </div>
            )}
            <p style={pSmall}>Acierto en tus últimas 30 respuestas de cada tema y, entre paréntesis, el total desde el principio. Con menos de 10 recientes se muestra solo el total.</p>
            <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 8 }}>
              {entradas.map((e) => (
                <div key={e.k} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ fontFamily: MONO, fontSize: 11, width: 38, color: C.ink2, flexShrink: 0 }}>{e.k}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: SANS, fontSize: 12.5, color: C.ink, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{temaTitulo(e.k)}</div>
                    <div style={{ height: 6, background: C.hair, borderRadius: 3, marginTop: 3, overflow: "hidden" }}><div style={{ width: `${e.pct}%`, height: "100%", background: e.pct >= 70 ? C.ok : e.pct >= 50 ? C.amber : C.red }} /></div>
                  </div>
                  <div style={{ fontFamily: MONO, fontSize: 12, width: 78, textAlign: "right", color: C.ink, flexShrink: 0 }}>{e.pct}% {e.reciente && <span style={{ color: C.ink2, fontSize: 10 }}>({e.total}%)</span>}</div>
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
