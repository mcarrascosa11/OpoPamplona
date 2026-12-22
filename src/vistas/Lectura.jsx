import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { TEMAS_GENERAL, TEMAS_ESP } from "../data/temas.js";
import { getCodigo } from "../lib/storage.js";
import { supabase } from "../lib/supabase.js";
import { TEXTOS_TEMAS } from "../data/textosTemas.js";
import { C, INK_FIJA, MONO, SANS, ctaGhost } from "../base.jsx";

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
export function VistaLectura({ state, persist }) {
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
