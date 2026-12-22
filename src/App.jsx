import React, { useState, useEffect, useCallback } from "react";
import { loadState, saveState, reconectar, hayPendiente, alCambiarFuera } from "./lib/storage.js";
import { prepararSinConexion } from "./lib/offline.js";
import { C, MONO, SANS, normalizarEstado, wrap, baseCSS } from "./base.jsx";
import { Inicio } from "./vistas/Inicio.jsx";
import { VistaLectura } from "./vistas/Lectura.jsx";
import { Resumenes } from "./vistas/Resumenes.jsx";
import { Test } from "./vistas/Test.jsx";
import { Supuestos } from "./vistas/Supuestos.jsx";
import { Progreso } from "./vistas/Progreso.jsx";
import { Tarjetas } from "./vistas/Tarjetas.jsx";

export default function App() {
  const [state, setState] = useState(null);
  const [saving, setSaving] = useState("idle");
  const [tab, setTab] = useState("inicio");
  // Sesión elegida en el calendario de Inicio (un día atrasado o el de hoy) para abrirla en Test.
  const [preset, setPreset] = useState(null);
  const abrirSesion = (pr) => { setPreset(pr); setTab("test"); };
  // Ronda de tarjetas abierta desde Inicio o desde el resultado de un test.
  const [tarjetasPreset, setTarjetasPreset] = useState(null);
  const abrirTarjetas = (pr) => { setTarjetasPreset(pr); setTab("tarjetas"); window.scrollTo({ top: 0 }); };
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
        {tab === "inicio" && <Inicio state={state} persist={persist} abrirSesion={abrirSesion} abrirResumen={abrirResumen} abrirTarjetas={abrirTarjetas} reload={() => loadState().then((s) => setState(normalizarEstado(s)))} />}
        {tab === "temas" && <VistaLectura state={state} persist={persist} />}
        {tab === "resumenes" && <Resumenes state={state} persist={persist} inicial={resumenPreset} />}
        {tab === "test" && <Test state={state} persist={persist} preset={preset} clearPreset={() => setPreset(null)} abrirResumen={abrirResumen} abrirTarjetas={abrirTarjetas} />}
        {tab === "tarjetas" && <Tarjetas state={state} persist={persist} preset={tarjetasPreset} clearPreset={() => setTarjetasPreset(null)} />}
        {tab === "supuestos" && <Supuestos state={state} persist={persist} />}
        {tab === "progreso" && <Progreso state={state} persist={persist} abrirSesion={abrirSesion} />}
      </main>
    </div>
  );
}

function Header({ tab, setTab, saving, sinConexion, darkMode, toggleDark }) {
  const tabs = [["inicio", "Inicio"], ["test", "Test"], ["tarjetas", "Tarjetas"], ["resumenes", "Resúmenes"], ["progreso", "Progreso"], ["supuestos", "Supuestos"], ["temas", "Leer temas"]];
  return (
    <header className="cabecera" style={{ borderBottom: `2px solid ${C.ink}`, marginBottom: 24, background: C.paper }}>
      <div style={{ maxWidth: 920, margin: "0 auto", padding: "14px 18px 0" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
          <div>
            <div style={{ fontFamily: MONO, fontSize: 11, letterSpacing: 2, color: C.red, fontWeight: 700 }}>OPOSICIÓN · TEST EL 6 DE MARZO DE 2027</div>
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
            <button key={k} onClick={() => setTab(k)} className="navbtn" aria-current={tab === k ? "page" : undefined} style={{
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
