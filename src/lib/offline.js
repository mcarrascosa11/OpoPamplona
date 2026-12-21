// Prepara la app para usarla sin conexión (public/sw.js).
// Devuelve true si ya está guardada entera en el dispositivo, false si no se ha
// podido y null si el navegador no lo admite (o en desarrollo).
export async function prepararSinConexion() {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return null;
  try {
    await navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" });
    // Pide al navegador que no borre lo guardado si le falta espacio.
    navigator.storage?.persist?.().catch(() => {});
    const { active } = await navigator.serviceWorker.ready;
    return await new Promise((ok) => {
      const canal = new MessageChannel();
      canal.port1.onmessage = (e) => ok(!!e.data?.lista);
      active.postMessage("preparar", [canal.port2]);
    });
  } catch { return false; }
}
