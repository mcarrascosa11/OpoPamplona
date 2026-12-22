/* ------------------------------------------------------------------
   FUSIÓN DE DOS PROGRESOS
   Une lo hecho en este dispositivo (local) con lo guardado en la nube
   (remoto) partiendo de la última versión que tenían en común (base).
   Hace falta cuando se estudia sin conexión y, mientras tanto, se ha
   guardado algo desde otro dispositivo: así no se pierde nada.
     · contadores (vistas, aciertos, fallos): se suman los dos avances;
     · caja, próxima y última de una pregunta: las del intento más reciente;
     · artículos del núcleo y tarjetas: el registro del intento más reciente,
       con las veces que ha salido y los fallos sumados;
     · sesiones: todas, por fecha;
     · listas de ids o fechas: altas y bajas de ambos lados;
     · anotaciones: se conservan las líneas de los dos;
     · el resto: gana lo local si cambió en los dos sitios.
   Sin base conocida (base = null) se queda con el contador mayor.
   ------------------------------------------------------------------ */
const CONTADORES = new Set(["vistas", "aciertos", "fallos"]);
const esObjeto = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const igual = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);

const unirListas = (b = [], l = [], r = []) => {
  const enBase = new Set(b), enLocal = new Set(l), enRemoto = new Set(r);
  return [
    ...r.filter((x) => enLocal.has(x) || !enBase.has(x)),
    ...l.filter((x) => !enRemoto.has(x) && !enBase.has(x)),
  ];
};

const unirSesiones = (b = [], l = [], r = []) => {
  const porFecha = (arr) => new Map(arr.map((s) => [s.fecha, s]));
  const base = porFecha(b), local = porFecha(l), remoto = porFecha(r);
  return unirListas([...base.keys()], [...local.keys()], [...remoto.keys()])
    .sort((x, y) => x - y)
    .map((f) => local.get(f) || remoto.get(f));
};

const unirTextos = (b = "", l = "", r = "") => {
  const enBase = new Set(b.split("\n")), enRemoto = new Set(r.split("\n"));
  const nuevas = l.split("\n").filter((x) => x.trim() && !enBase.has(x) && !enRemoto.has(x));
  return nuevas.length ? `${r.trimEnd()}\n${nuevas.join("\n")}`.trimStart() : r;
};

export function fusionar(base, local, remoto) {
  if (igual(local, remoto)) return local;
  const sinBase = !base;
  const unir = (b, l, r, clave, padre) => {
    if (CONTADORES.has(clave) && (typeof l === "number" || typeof r === "number")) {
      return sinBase ? Math.max(l || 0, r || 0) : Math.max(0, (r || 0) + (l || 0) - (b || 0));
    }
    if (!sinBase && igual(l, b)) return r;
    if (!sinBase && igual(r, b)) return l;
    if (l === undefined) return r; // borrado en un sitio y cambiado en el otro: se conserva
    if (r === undefined) return l;
    if (Array.isArray(l) && Array.isArray(r)) {
      if (clave === "sesiones") return unirSesiones(b, l, r);
      return [...l, ...r].every((x) => typeof x !== "object") ? unirListas(b, l, r) : l;
    }
    if ((padre === "nucleo" || padre === "tarjetas") && esObjeto(l) && esObjeto(r)) {
      const suma = (k) => (sinBase ? Math.max(l[k] || 0, r[k] || 0) : Math.max(0, (r[k] || 0) + (l[k] || 0) - (b?.[k] || 0)));
      return { ...((l.ultima || 0) >= (r.ultima || 0) ? l : r), v: suma("v"), f: suma("f") };
    }
    if (esObjeto(l) && esObjeto(r)) {
      const bo = esObjeto(b) ? b : {};
      const out = {};
      for (const k of new Set([...Object.keys(r), ...Object.keys(l)])) {
        const v = unir(bo[k], l[k], r[k], k, clave);
        if (v !== undefined) out[k] = v;
      }
      if (padre === "preguntas") {
        const reciente = (l.ultima || 0) >= (r.ultima || 0) ? l : r;
        for (const k of ["ultima", "caja", "proxima"]) if (reciente[k] !== undefined) out[k] = reciente[k];
      }
      return out;
    }
    if (typeof l === "string" && typeof r === "string" && padre === "notasResumen") return unirTextos(b, l, r);
    return l;
  };
  return unir(base || {}, local, remoto, null, null);
}
