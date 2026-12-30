import React, { useState } from "react";
import { temaTitulo } from "../data/temas.js";
import { NIVELES_SEGURIDAD } from "../lib/repaso.js";
import { UNIDAD, unidadDe } from "../lib/nucleo.js";
import { C, MONO, SANS, Chip, Label, p, pSmall, ctaGhost } from "../base.jsx";

/* ---------- REVISIÓN DE UNA TANDA ----------
   items: [{ q, elegida (índice original o null), conf ("seguro" | "dudo" | "ciegas" | null) }].
   Se usa al acabar una tanda y para ver tandas antiguas desde Progreso. */
export function RevisionTanda({ items, state, persist }) {
  const [filtro, setFiltro] = useState("todas"); // cómo salió: clave de SALIO
  const [nivel, setNivel] = useState(null); // lo seguro que ibas: id de NIVELES_SEGURIDAD o null
  const res = items.map((it, i) => {
    const blank = it.elegida === null || it.elegida === undefined;
    return { ...it, i, blank, ok: !blank && it.elegida === it.q.c };
  });
  // Dos filtros que se combinan: cómo salió y lo seguro que ibas. Los números de cada fila cuentan con el otro puesto.
  const SALIO = { todas: () => true, aciertos: (x) => x.ok, fallos: (x) => !x.ok && !x.blank, blancos: (x) => x.blank };
  const conNivel = (n) => res.filter((x) => !n || (!x.blank && x.conf === n));
  const cuantas = (salio, n) => conNivel(n).filter(SALIO[salio]).length;
  const visibles = conNivel(nivel).filter(SALIO[filtro]);
  const niveles = NIVELES_SEGURIDAD.map((n) => ({ ...n, ok: cuantas("aciertos", n.id), mal: cuantas("fallos", n.id) })).filter((n) => n.ok + n.mal);
  const elegirNivel = (n) => { const nuevo = nivel === n ? null : n; setNivel(nuevo); if (!cuantas(filtro, nuevo)) setFiltro("todas"); };
  const nombre = (c) => (NIVELES_SEGURIDAD.find((n) => n.id === c) || {}).nombre;
  return (
    <>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: niveles.length ? 12 : 18 }}>
        {[["todas", "Todas"], ["aciertos", "Aciertos"], ["fallos", "Fallos"], ["blancos", "En blanco"]].map(([k, t]) => (
          <Chip key={k} on={filtro === k} onClick={() => setFiltro(k)} disabled={!cuantas(k, nivel)}>{t} ({cuantas(k, nivel)})</Chip>
        ))}
      </div>
      {niveles.length > 0 && (
        <div style={{ marginBottom: 18 }}>
          <Label>Según lo seguro que ibas</Label>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {niveles.map((n) => (
              <Chip key={n.id} on={nivel === n.id} onClick={() => elegirNivel(n.id)}>{n.nombre} · {n.ok}✓ {n.mal}✗ · {Math.round((n.ok / (n.ok + n.mal)) * 100)} %</Chip>
            ))}
          </div>
        </div>
      )}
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
              <Explicacion q={q} />
              {!x.ok && <ApuntarRegla key={`${q.id}-${i}`} q={q} state={state} persist={persist} />}
            </div>
          </div>
        );
      })}
    </>
  );
}

/* ---------- EXPLICACIÓN ----------
   Primero el artículo (si es del núcleo) y la regla; el examen del que sale, la letra de la plantilla
   oficial y la referencia, al final y en pequeño. */
export function Explicacion({ q }) {
  const u = UNIDAD.get(unidadDe(q));
  return (
    <>
      {u && <p style={{ ...pSmall, margin: "0 0 6px", fontWeight: 700, color: C.ink }}>{u.titulo} · {u.norma}</p>}
      <p style={{ ...pSmall, margin: 0 }}>{q.exp}</p>
      {q.origen && <p style={{ ...pSmall, fontSize: 11.5, margin: "8px 0 0", opacity: 0.75 }}>{q.origen}</p>}
    </>
  );
}

/* ---------- APUNTAR REGLA ----------
   Guarda en una línea la regla que explica un fallo, al final de las anotaciones del
   tema (las mismas que se editan en Resúmenes), con el id de la pregunta. */
export function ApuntarRegla({ q, state, persist }) {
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
