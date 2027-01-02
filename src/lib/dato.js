// Dato que pide cada pregunta: las de un mismo grupo de src/data/mismoDato.js piden lo mismo con otras palabras.
import { MISMO_DATO } from "../data/mismoDato.js";

const GRUPO = new Map(MISMO_DATO.flatMap((g) => g.map((id) => [id, g])));

// La pregunta y las que piden su mismo dato.
export const mismoDato = (id) => GRUPO.get(id) || [id];
export const datoDe = (id) => mismoDato(id)[0];

// Última vez que salió ese dato, con cualquiera de sus preguntas (0: nunca).
export const ultimaVezDato = (id, historial = {}) =>
  Math.max(...mismoDato(id).map((x) => (Number(historial[x]?.vistas) > 0 ? Number(historial[x].ultima) || 1 : 0)));

// Deja delante una pregunta de cada dato y al final las que lo repiten.
export const repetidasAlFinal = (lista) => {
  const vistos = new Set(), primeras = [], repetidas = [];
  for (const q of lista) {
    const d = datoDe(q.id);
    (vistos.has(d) ? repetidas : primeras).push(q);
    vistos.add(d);
  }
  return [...primeras, ...repetidas];
};
