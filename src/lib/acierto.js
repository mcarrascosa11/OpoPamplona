/* ------------------------------------------------------------------
   ACIERTO RECIENTE POR TEMA
   Los contadores de state.temas suman desde el primer día y casi no se
   mueven aunque se mejore. Aquí se miran las últimas RECIENTES
   respuestas de cada tema en las tandas que guardan el detalle (las 30
   últimas). Los blancos cuentan como no acertadas, igual que en
   state.temas. Con menos de MINIMO recientes se usa el total.
   ------------------------------------------------------------------ */
import { versionDe } from "../data/reescritas.js";

const RECIENTES = 30;
const MINIMO = 10;

export function aciertoReciente(sesiones = [], porId) {
  const r = {};
  for (let i = sesiones.length - 1; i >= 0; i--) {
    for (const d of sesiones[i].detalle || []) {
      const q = versionDe(porId.get(d.id), sesiones[i].fecha); if (!q) continue;
      const t = (r[q.tema] ||= { v: 0, a: 0, f: 0 });
      if (t.v >= RECIENTES) continue;
      t.v += 1;
      if (d.r === q.c) t.a += 1; else if (d.r !== null && d.r !== undefined) t.f += 1;
    }
  }
  return r;
}

const cache = new WeakMap(); // sesiones → recuento, para no repetirlo en cada pintado
export function rendimientoTema(state, tema, porId) {
  const ses = state.sesiones || [];
  if (!cache.has(ses)) cache.set(ses, aciertoReciente(ses, porId));
  const rec = cache.get(ses)[tema];
  if (rec && rec.v >= MINIMO) return { ...rec, pct: rec.a / rec.v, reciente: true };
  const st = state.temas?.[tema] || {};
  const v = st.vistas || 0;
  return { v, a: st.aciertos || 0, f: st.fallos || 0, pct: v ? (st.aciertos || 0) / v : null, reciente: false };
}
