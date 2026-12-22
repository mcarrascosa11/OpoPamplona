/* ------------------------------------------------------------------
   NOTAS DEL TEST DE ARQUITECTO DEL GOBIERNO DE NAVARRA (7-3-2026)
   Resultados definitivos de la primera prueba (30 puntos, corte en 15,
   cada fallo resta 1/3), publicados el 9-4-2026: solo las notas, sin
   nombres. Sirven para situar un simulacro frente a gente real. Es una
   referencia, no una predicción: el examen era otro y con otro temario.
   ------------------------------------------------------------------ */
export const NOTAS_NAVARRA = [
  23.33, 22.83, 22.83, 21.92, 21.11, 21.11, 20, 19.9, 19.39, 19.39, 19.39, 19.09, 19.09, 18.99,
  18.79, 17.68, 17.27, 16.87, 15.96, 15.35, 15.15, 14.95, 14.75, 14.65, 14.24, 14.14, 13.84, 13.74,
  13.23, 13.03, 13.03, 12.73, 12.63, 12.53, 12.02, 11.62, 11.11, 10.51, 10.2, 10.1, 9.8, 9.6,
  9.39, 9.29, 9.19, 8.99, 8.79, 8.48, 8.28, 8.08, 7.98, 7.47, 7.17, 6.97, 6.87, 6.87,
  6.67, 5.96, 5.56, 5.56, 5.45, 5.45, 5.05, 4.95, 4.85, 4.65, 4.34, 4.14, 4.14, 4.04,
  3.84, 3.74, 3.64, 3.54, 3.54, 3.43, 3.23, 2.93, 2.22, 2.12, 1.52, 0.91,
];
// Nota con la que se quedaba entre los nueve primeros.
export const NOTA_ARRIBA = 19.5;
export const puestoNavarra = (nota30) => Math.min(NOTAS_NAVARRA.length, NOTAS_NAVARRA.filter((x) => x > nota30).length + 1);
