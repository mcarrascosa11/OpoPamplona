import React, { useState, useEffect } from "react";
import { temaTitulo, esGeneral, temaNum } from "../data/temas.js";
import { RESUMENES } from "../data/resumenes.js";
import { REPASOS } from "../data/repasos.js";
import { taparRegla } from "../lib/tarjetas.js";
import { C, MONO, SANS, Ficha, Chip, Label, p, pSmall, ctaGhost } from "../base.jsx";
import { Tapado } from "./Tarjetas.jsx";

/* ---------- RESÚMENES ---------- */
// Repaso de 15 minutos (src/data/repasos.js): las reglas que más fallas y más caen, cada una con su
// trampa, y las tablas que más rinden. Va encima del resumen completo y lo abre el paso 1 de «Hoy toca».
function RepasoRapido({ codigo }) {
  const rep = REPASOS[codigo];
  const [vistas, setVistas] = useState(() => new Set()); // reglas destapadas
  const [todo, setTodo] = useState(false);
  useEffect(() => { setVistas(new Set()); setTodo(false); }, [codigo]);
  if (!rep) return null;
  return (
    <Ficha codigo={`${codigo} · REPASO DE 15 MINUTOS`} titulo="Lo que más fallas y más cae">
      <p style={pSmall}>{rep.reglas.length} reglas, cada una con la trampa que ponen los exámenes, y {rep.tablas.length === 1 ? "una tabla" : `${rep.tablas.length} tablas`}. El título dice de qué va cada una y los datos van tapados: di cada uno de memoria y toca la regla para comprobarlo. El resumen completo sigue debajo.</p>
      <Chip on={todo} onClick={() => { setTodo((v) => !v); setVistas(new Set()); }}>{todo ? "Volver a tapar" : "Destapar todo"}</Chip>
      <ol style={{ listStyle: "none", padding: 0, margin: "12px 0 0" }}>
        {rep.reglas.map((x, i) => {
          const abierta = todo || vistas.has(i);
          return (
            <li key={i} onClick={() => !abierta && setVistas((v) => new Set(v).add(i))} style={{ padding: "11px 0", borderTop: `1px solid ${C.hair}`, cursor: abierta ? "default" : "pointer" }}>
              <h3 style={{ fontFamily: SANS, fontSize: 15.5, fontWeight: 800, lineHeight: 1.35, color: C.ink, margin: 0 }}><span style={{ color: C.red }}>{i + 1}.</span> {x.titulo}</h3>
              <div style={{ fontFamily: MONO, fontSize: 10.5, color: C.ink2, margin: "2px 0 6px" }}>{x.art}</div>
              <div style={{ fontFamily: SANS, fontSize: 14.5, lineHeight: 1.7, color: C.ink }}><Tapado trozos={taparRegla(x.regla)} abierto={abierta} /></div>
              {abierta && x.trampa && (
                <div style={{ fontFamily: SANS, fontSize: 13, lineHeight: 1.5, color: C.ink2, marginTop: 6, paddingLeft: 10, borderLeft: `2px solid ${C.amber}` }}>
                  <b style={{ color: C.amber }}>Trampa.</b> {x.trampa}
                </div>
              )}
            </li>
          );
        })}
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

export function Resumenes({ state, persist, inicial = null }) {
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
