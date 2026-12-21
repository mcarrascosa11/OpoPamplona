import { supabase } from "./supabase.js";
import { fusionar } from "./fusion.js";

/* ------------------------------------------------------------------
   ALMACENAMIENTO
   - Por defecto: localStorage (cada dispositivo lleva su progreso).
   - Si hay Supabase y un código de sincronización, el progreso se replica.
   - El código se trata como una credencial: las nuevas altas exigen al menos
     20 caracteres y la UI puede generar 128 bits aleatorios.

   Sin conexión: todo se guarda en el dispositivo y queda «pendiente». Mientras
   haya algo pendiente nunca se baja la versión de la nube por encima: primero
   se sube lo hecho y, si otro dispositivo guardó algo entretanto, se fusionan
   los dos progresos (fusion.js).
     LS_SYNC: { rev, pendiente, envios }
       rev       → updated_at de la última versión de la nube que se conoce;
       pendiente → hay cambios de este dispositivo sin subir;
       envios    → subidas sin confirmar (quizá llegaron y se cortó la respuesta).
     LS_BASE: esa última versión en común; solo existe si hay algo pendiente.
   ------------------------------------------------------------------ */

const supa = supabase;
const LS_DATA = "oposicion-pamplona-v1";
const LS_CODE = "oposicion-pamplona-sync";
const LS_SYNC = "oposicion-pamplona-sync-estado";
const LS_BASE = "oposicion-pamplona-base";
const MIN_CODE_LENGTH = 20;
const PLAZO_CARGA = 8000;
const PLAZO_ENVIO = 30000;

const leer = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const escribir = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); return true; } catch { return false; } };
const leerJSON = (k) => { try { return JSON.parse(leer(k) || "null"); } catch { return null; } };
const leerSync = () => leerJSON(LS_SYNC) || {};
const escribirSync = (m) => escribir(LS_SYNC, JSON.stringify(m));
const sinRed = () => typeof navigator !== "undefined" && navigator.onLine === false;

export const syncDisponible = () => !!supa;
export const getCodigo = () => leer(LS_CODE) || "";
export const codigoSeguro = (c) => !c || c.trim().length >= MIN_CODE_LENGTH;
export const generarCodigoSeguro = () => {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
};
export const setCodigo = (c) => {
  const limpio = (c || "").trim();
  if (limpio && !codigoSeguro(limpio)) return false;
  if (limpio !== getCodigo()) { escribir(LS_SYNC, null); escribir(LS_BASE, null); }
  return escribir(LS_CODE, limpio || null);
};

// ¿Queda algo hecho en este dispositivo sin subir a la nube?
export const hayPendiente = () => !!(supa && getCodigo() && leerSync().pendiente);

// Aviso a la app cuando el progreso cambia por una fusión o por una bajada tardía.
let avisar = () => {};
export const alCambiarFuera = (fn) => { avisar = fn; return () => { avisar = () => {}; }; };

let enMemoria = null; // lo último que esta pestaña ha leído o guardado
let alDia = false;    // en esta visita ya se ha hablado con la nube
const guardarLocal = (texto) => { enMemoria = texto; return escribir(LS_DATA, texto); };

const nube = () => supa.from("progreso");
const plazo = (ms) => AbortSignal.timeout(ms);

async function bajar(codigo, ms) {
  const { data: fila, error } = await nube().select("data, updated_at").eq("codigo", codigo).abortSignal(plazo(ms)).maybeSingle();
  if (error) throw error;
  if (!fila || !fila.data) return null;
  const { _envio, ...datos } = fila.data;
  return { datos, envio: _envio, rev: fila.updated_at };
}

// Tras una subida confirmada: si entretanto se ha guardado algo más, sigue pendiente.
function confirmar(texto, rev) {
  alDia = true;
  const igual = leer(LS_DATA) === texto;
  escribir(LS_BASE, igual ? null : texto);
  escribirSync({ rev, pendiente: !igual });
}

async function subir() {
  const codigo = getCodigo();
  if (!supa || !codigo) return true;
  for (let intento = 0; intento < 5; intento++) {
    const sync = leerSync();
    if (!sync.pendiente) return true;
    if (sinRed()) return false;
    try {
      const texto = leer(LS_DATA);
      const envio = generarCodigoSeguro();
      const fila = { data: { ...JSON.parse(texto), _envio: envio }, updated_at: new Date().toISOString() };
      if (sync.rev) {
        // Solo sube si la nube sigue en la versión conocida; si no, no toca ninguna fila.
        escribirSync({ ...sync, envios: [...(sync.envios || []), envio].slice(-20) });
        const { data, error } = await nube().update(fila).eq("codigo", codigo).eq("updated_at", sync.rev).select("updated_at").abortSignal(plazo(PLAZO_ENVIO));
        if (error) return false;
        if (data.length) { confirmar(texto, data[0].updated_at); continue; }
      }
      const remoto = await bajar(codigo, PLAZO_ENVIO);
      if (!remoto) {
        const { data, error } = await nube().upsert({ codigo, ...fila }, { onConflict: "codigo" }).select("updated_at").abortSignal(plazo(PLAZO_ENVIO));
        if (error || !data.length) return false;
        confirmar(texto, data[0].updated_at);
        continue;
      }
      // Si lo que hay en la nube es una subida nuestra sin confirmar, ella es la base común.
      const nuestra = !!remoto.envio && (leerSync().envios || []).includes(remoto.envio);
      const local = leerJSON(LS_DATA);
      const unido = fusionar(nuestra ? remoto.datos : leerJSON(LS_BASE), local, remoto.datos);
      guardarLocal(JSON.stringify(unido));
      escribir(LS_BASE, JSON.stringify(remoto.datos));
      escribirSync({ rev: remoto.rev, pendiente: true });
      avisar(unido);
    } catch { return false; }
  }
  return !leerSync().pendiente;
}

// Las subidas van de una en una.
let turno = Promise.resolve();
const enTurno = (fn) => (turno = turno.then(fn, fn));

async function traer(ms) {
  const codigo = getCodigo();
  if (!supa || !codigo || sinRed()) return false;
  const antes = leer(LS_DATA);
  try {
    const remoto = await bajar(codigo, ms);
    if (leerSync().pendiente || leer(LS_DATA) !== antes) return false; // se ha guardado algo mientras tanto
    alDia = true;
    if (!remoto) return false;
    guardarLocal(JSON.stringify(remoto.datos));
    escribir(LS_BASE, null);
    escribirSync({ rev: remoto.rev, pendiente: false });
    return true;
  } catch { return false; /* sin red: vale lo local */ }
}

export async function loadState() {
  if (hayPendiente()) {
    await Promise.race([enTurno(subir), new Promise((r) => setTimeout(r, PLAZO_CARGA))]);
  } else {
    await traer(PLAZO_CARGA);
  }
  enMemoria = leer(LS_DATA);
  return leerJSON(LS_DATA);
}

// Guarda en el dispositivo y sube a la nube. Devuelve false si queda pendiente de subir.
export async function saveState(state) {
  const previo = leer(LS_DATA);
  let siguiente = state;
  // Otra pestaña de este dispositivo ha guardado algo: se unen los dos cambios.
  if (enMemoria !== null && previo !== null && previo !== enMemoria) {
    try { siguiente = fusionar(JSON.parse(enMemoria), state, JSON.parse(previo)); } catch {}
  }
  const conNube = supa && getCodigo();
  if (conNube) {
    const sync = leerSync();
    if (!sync.pendiente) {
      escribir(LS_BASE, previo);
      escribirSync({ ...sync, pendiente: true });
    }
  }
  const guardado = guardarLocal(JSON.stringify(siguiente));
  if (siguiente !== state) avisar(siguiente);
  if (!conNube) return guardado;
  return enTurno(subir);
}

// Al recuperar la conexión: sube lo pendiente o, si al abrir no había red, baja lo de la nube.
export async function reconectar() {
  if (hayPendiente()) return enTurno(subir);
  if (!alDia && (await traer(PLAZO_ENVIO))) avisar(leerJSON(LS_DATA));
  return true;
}
