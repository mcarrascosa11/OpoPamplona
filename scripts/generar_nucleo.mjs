/* ------------------------------------------------------------------
   GENERA src/data/nucleo.js: los artículos que más se repiten en los
   exámenes navarros, con las preguntas del banco que tratan cada uno.
   Uso: node scripts/generar_nucleo.mjs [--ver]
   Una unidad es un artículo (o, en el CTE, un apartado de una sección).
   Entran:
     · las preguntadas en 2 o más de los 13 exámenes navarros;
     · las de los temas propios de Pamplona, que no tienen exámenes
       reales: agrupadas a mano en scripts/nucleo_ajustes.json.
   valor: preguntas del examen que se esperan de esa unidad = reparto del
   tema × parte de las preguntas navarras del tema que caen en ella.
   ------------------------------------------------------------------ */
import { readFileSync, writeFileSync } from "node:fs";
import { PREGUNTAS } from "../src/data/preguntas.js";
import { EXAMENES_REALES } from "../src/data/reales.js";
import { REPARTO_PAMPLONA as REPARTO } from "../src/data/reparto.js";

const NAVARROS = new Set(EXAMENES_REALES.filter((e) => e.grupo.startsWith("Navarra")).map((e) => e.codigo));
const activa = (q) => q.estado !== "retirada" && !q.variante_de && REPARTO[q.tema] > 0;
const REALES = EXAMENES_REALES.flatMap((e) => e.preguntas).filter(activa);
const APP = PREGUNTAS.filter(activa);
// Norma principal de cada tema, para las preguntas que solo dicen «art. 7».
const limpia = (s) => s.replace(/\s+/g, " ").replace(/artículos/gi, "arts.").replace(/artículo/gi, "art.").replace(/sección (SI|SUA|HS|HE|HR)/g, "$1").replace(/DB[ -]/g, "DB ");
const normaDe = (t) => {
  const cte = t.match(/\bDB (SI|SUA|SE-C|SE-AE|SE-A|SE-F|SE-M|SE|HS|HE|HR)\b/); if (cte && !/^.{0,40}DA DB/.test(t)) return "DB-" + cte[1];
  if (/DA DB SUA/.test(t)) return "DA DB-SUA/2";
  const n = t.match(/\b(\d{1,4}\/(?:19|20)\d{2})\b/); return n ? n[1] : null;
};
const unidadDe = (t, norma) => {
  if (norma?.startsWith("DB-S") && /DB-(SI|SUA)$/.test(norma) || /DB-(HS|HE|HR)$/.test(norma || "")) {
    const s = t.match(/\b(SI|SUA|HS|HE)[ -]?(\d)\b/);
    if (!s) return /anejo/i.test(t) ? "anejo A" : null;
    const r = t.slice(s.index); const a = r.match(/(?:tabla|apdo\.?|apartados?|punto)\s*(\d+)(?:\.\d+)*/i) || r.match(/^\w+ \d-(\d)/);
    return `${s[1]} ${s[2]}${a && (norma === "DB-SI" || norma === "DB-SUA") ? `.${a[1]}` : ""}`;
  }
  if (/^DB-SE/.test(norma || "")) { const a = t.match(/(?:apartado|apdo\.?|tabla|art\.)\s*(\d+)/i); return a ? `apdo. ${a[1]}` : /anejo/i.test(t) ? "anejo A" : null; }
  if (norma === "DA DB-SUA/2") return /anejo B/.test(t) ? "anejo B" : "tabla 2";
  const pn = t.match(/anexos? (PN\d)/); if (pn) return `anexo ${pn[1]}`;
  const anx = t.match(/\b(anexo|anejo) (IV|I{1,3}|V|\d)\b/); const a = t.match(/\barts?\.\s*(\d+)(?:\s*(bis|ter|quáter|quinquies|sexies))?/i);
  if (anx && (norma === "142/2004" || !a)) return `${anx[1]} ${anx[2]}${a && norma === "142/2004" ? `, art. ${a[1]}` : ""}`;
  return a ? `art. ${a[1]}${a[2] ? ` ${a[2].toLowerCase()}` : ""}` : null;
};
const porDefecto = {}; // norma más citada de cada tema
const cita = (q) => {
  const base = q.origen || q.exp || ""; const i = base.indexOf("Referencia:");
  return limpia(i >= 0 ? `${base.slice(i + 11)} ${q.origen ? q.exp : ""}` : `${q.q} ${q.exp}`).slice(0, 420);
};
const contar = (o, k) => { o[k] = (o[k] || 0) + 1; };
const normas = {};
for (const q of [...REALES, ...APP]) { const n = normaDe(cita(q)); if (n) contar((normas[q.tema] ||= {}), n); }
for (const t in normas) porDefecto[t] = Object.entries(normas[t]).sort((a, b) => b[1] - a[1])[0][0];
const claveDe = (q) => { const t = cita(q); const n = normaDe(t) || porDefecto[q.tema]; const u = unidadDe(t, n); return u ? `${q.tema}|${n}|${u}` : null; };

const U = new Map(); const sinClave = [];
for (const q of [...REALES, ...APP]) {
  const k = claveDe(q); if (!k) { sinClave.push(q.id); continue; }
  if (!U.has(k)) U.set(k, { clave: k, tema: q.tema, examenes: new Set(), nav: 0, preguntas: [] });
  const u = U.get(k); u.preguntas.push(q.id); if (q.real && NAVARROS.has(q.real.examen)) { u.examenes.add(q.real.examen); u.nav++; }
}
// Ajustes a mano (scripts/nucleo_ajustes.json): título y cita de cada unidad, preguntas que sobran o van en
// otra, unidades descartadas y las unidades de los temas de Pamplona.
const AJUSTES = JSON.parse(readFileSync(new URL("./nucleo_ajustes.json", import.meta.url), "utf8"));
const elegidas = [...U.values()].filter((u) => u.examenes.size >= 2 && !AJUSTES.unidades[u.clave]?.fuera);
const sinTitulo = elegidas.filter((u) => !AJUSTES.unidades[u.clave]).map((u) => u.clave);
const porClave = new Map(elegidas.map((u) => [u.clave, u]));
for (const [clave, a] of Object.entries(AJUSTES.unidades)) {
  const u = porClave.get(clave); if (!u) continue;
  const sobran = new Set([...(a.quitar || []), ...Object.keys(a.mover || {})]);
  u.preguntas = u.preguntas.filter((id) => !sobran.has(id));
  for (const [id, destino] of Object.entries(a.mover || {})) porClave.get(destino)?.preguntas.push(id);
}

const navTema = {}; for (const q of REALES) if (NAVARROS.has(q.real.examen)) contar(navTema, q.tema);
const appTema = {}; for (const q of APP) contar(appTema, q.tema);
const lista = [
  ...elegidas.map((u) => ({ clave: u.clave, tema: u.tema, norma: AJUSTES.unidades[u.clave]?.norma || u.clave, titulo: AJUSTES.unidades[u.clave]?.titulo || "", examenes: u.examenes.size, valor: (REPARTO[u.tema] * u.nav) / navTema[u.tema], preguntas: u.preguntas })),
  ...AJUSTES.pamplona.map((u) => ({ clave: u.clave, tema: u.tema, norma: u.norma, titulo: u.titulo, examenes: 0, valor: (REPARTO[u.tema] * u.preguntas.length) / appTema[u.tema], preguntas: u.preguntas })),
].map((u) => ({ ...u, valor: Math.round(u.valor * 100) / 100 })).sort((a, b) => b.valor - a.valor || a.clave.localeCompare(b.clave));

const ids = lista.flatMap((u) => u.preguntas); const existe = new Set([...REALES, ...APP].map((q) => q.id));
const malos = ids.filter((id, i) => ids.indexOf(id) !== i || !existe.has(id));
if (sinTitulo.length) console.log("SIN TÍTULO (añádelas a nucleo_ajustes.json):", sinTitulo.join("  "));
if (malos.length) { console.error("Preguntas repetidas o inexistentes:", malos.join(" ")); process.exit(1); }
if (process.argv.includes("--ver")) for (const u of lista) console.log(u.valor.toFixed(2), u.clave, "·", u.titulo, `· ${u.examenes} ex · ${u.preguntas.length} preg`);
console.log(`unidades ${lista.length} · preguntas ${ids.length} · valor ${lista.reduce((s, u) => s + u.valor, 0).toFixed(1)} de 100`);

writeFileSync(new URL("../src/data/nucleo.js", import.meta.url), `/* ==================================================================
   NÚCLEO: los artículos que más se repiten en los 13 exámenes navarros
   (preguntados en 2 o más) y las reglas de los temas propios de
   Pamplona. Es la base del repaso diario (src/lib/nucleo.js).
   Generado por scripts/generar_nucleo.mjs: no editar a mano; los
   títulos y los arreglos van en scripts/nucleo_ajustes.json.
   clave, tema, norma (cita corta), titulo, examenes (en cuántos
   exámenes navarros ha salido; 0 en los temas de Pamplona), valor
   (preguntas del examen que se esperan de ahí) y preguntas del banco
   (originales; las variantes entran por su variante_de).
   ================================================================== */
export const NUCLEO = [
${lista.map((u) => "  " + JSON.stringify(u)).join(",\n")},
];
`);
