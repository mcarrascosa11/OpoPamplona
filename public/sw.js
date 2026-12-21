/* ------------------------------------------------------------------
   USO SIN CONEXIÓN
   Guarda en el dispositivo la última versión de la app (la página y su
   archivo de /assets, que lleva dentro todas las preguntas, resúmenes y
   repasos) para que se abra también sin internet.
   Con conexión siempre se pide antes la página nueva: cada despliegue se
   ve al momento y sustituye a la copia guardada. La página solo se guarda
   cuando sus archivos ya están guardados, así la copia nunca queda a medias.
   El progreso no pasa por aquí: lo lleva src/lib/storage.js.
   ------------------------------------------------------------------ */
const CACHE = "opopamplona";
const INICIO = "/";
const ESPERA = 4000; // con mala conexión, a los 4 segundos se abre la copia guardada

const recursosDe = (html) => [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1]);

async function guardarVersion(respuesta) {
  const cache = await caches.open(CACHE);
  const recursos = recursosDe(await respuesta.clone().text());
  if (!recursos.length) return; // no es la app (por ejemplo, el portal de una wifi)
  for (const r of recursos) {
    if (await cache.match(r)) continue;
    const x = await fetch(r);
    if (!x.ok) return;
    await cache.put(r, x);
  }
  await cache.put(INICIO, respuesta);
  for (const pedido of await cache.keys()) {
    const ruta = new URL(pedido.url).pathname;
    if (ruta.startsWith("/assets/") && !recursos.includes(ruta)) await cache.delete(pedido);
  }
}

async function estaLista() {
  const cache = await caches.open(CACHE);
  const inicio = await cache.match(INICIO);
  if (!inicio) return false;
  for (const r of recursosDe(await inicio.text())) if (!(await cache.match(r))) return false;
  return true;
}

async function actualizar() {
  try {
    const r = await fetch(INICIO, { cache: "no-cache" });
    if (r.ok) await guardarVersion(r);
  } catch { /* sin conexión: vale lo que haya guardado */ }
}

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

// La app pregunta si ya se puede usar sin conexión.
self.addEventListener("message", (e) => {
  if (e.data !== "preparar") return;
  e.waitUntil((async () => {
    if (!(await estaLista())) await actualizar();
    e.ports[0]?.postMessage({ lista: await estaLista() });
  })());
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;

  if (e.request.mode === "navigate" && url.pathname === INICIO) {
    const red = fetch(e.request);
    const copia = red.then((r) => (r.ok ? r.clone() : null), () => null);
    e.waitUntil(copia.then((r) => r && guardarVersion(r)).catch(() => {}));
    e.respondWith((async () => {
      const guardada = await (await caches.open(CACHE)).match(INICIO);
      if (!guardada) return red;
      const tarda = new Promise((ok) => setTimeout(ok, ESPERA, guardada));
      return Promise.race([red.then((r) => (r.ok ? r : guardada), () => guardada), tarda]);
    })());
    return;
  }

  if (url.pathname.startsWith("/assets/")) {
    e.respondWith((async () => (await (await caches.open(CACHE)).match(url.pathname)) || fetch(e.request))());
  }
});
