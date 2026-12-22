/* ------------------------------------------------------------------
   FASES HASTA EL EXAMEN
   El examen es el sábado 6 de marzo de 2027. En la última fase no
   entran artículos nuevos: se vuelve a pasar todo el núcleo, para que
   cada artículo se haya recordado en las dos semanas anteriores.
   ------------------------------------------------------------------ */
export const EXAMEN = "2027-03-06";
export const VISPERA = "2027-03-05";
export const FASES = [
  { id: "aprender", n: 1, nombre: "Aprender el núcleo", desde: "2026-12-22", hasta: "2027-01-31", cuando: "hasta finales de enero", texto: "Entran los artículos que más caen, unos pocos cada día, y vuelven hasta que salen solos." },
  { id: "afianzar", n: 2, nombre: "Afianzar y ampliar", desde: "2027-02-01", hasta: "2027-02-19", cuando: "primera mitad de febrero", texto: "El núcleo ya vuelve cada una o dos semanas; el sitio que deja libre lo ocupan los temas de fuera del núcleo." },
  { id: "final", n: 3, nombre: "Repaso final", desde: "2027-02-20", hasta: VISPERA, cuando: "las dos últimas semanas", texto: "Nada nuevo: se vuelve a pasar todo el núcleo, primero lo que más cae." },
];
export const faseDe = (iso) => FASES.find((f) => iso >= f.desde && iso <= f.hasta) || (iso < FASES[0].desde ? FASES[0] : null);
// Comienzo de la fase final si ya se está en ella (en milisegundos), o null.
export const inicioFinal = (iso) => {
  const f = faseDe(iso);
  return f?.id === "final" ? new Date(`${f.desde}T00:00:00`).getTime() : null;
};
