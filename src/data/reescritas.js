/* Preguntas propias reescritas el 27-12-2026 para corregir un sesgo: en el banco, «Todas las respuestas
   anteriores son correctas» era la buena el 95 % de las veces, «a) y c)» el 89 % y «Ninguna» nunca, cuando en
   los exámenes reales lo son alrededor del 63, el 60 y el 19 %. Mandan sobre lo escrito en
   src/data/preguntas/<TEMA>.js y src/data/variantes/<TEMA>.js: si hay que corregir una de estas, se corrige
   en src/data/reescritas/. Campos: o, c, exp y, si cambia el enunciado, q.
   Cada pregunta lleva reescrita (desde cuándo) y antes (la versión anterior): las tandas guardadas antes de ese
   momento se leen con la versión que se contestó (versionDe). */
import { REESCRITAS_TODAS } from "./reescritas/todas.js";
import { REESCRITAS_DOS } from "./reescritas/dos.js";
import { REESCRITAS_NINGUNA } from "./reescritas/ninguna.js";

export const REESCRITAS_DESDE = Date.UTC(2026, 11, 27, 12, 45);
export const REESCRITAS = { ...REESCRITAS_TODAS, ...REESCRITAS_DOS, ...REESCRITAS_NINGUNA };
export const aplicarReescritas = (lista) => lista.map((q) => {
  const n = REESCRITAS[q.id];
  return n ? { ...q, ...n, reescrita: REESCRITAS_DESDE, antes: { q: q.q, o: q.o, c: q.c, exp: q.exp } } : q;
});

// La pregunta tal como era en esa fecha.
export const versionDe = (q, fecha) => (q?.reescrita && fecha < q.reescrita ? { ...q, ...q.antes } : q);
