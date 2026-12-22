/* ==================================================================
   TARJETAS DEL NÚCLEO
   Lo que hay que saber de memoria de cada artículo de src/data/nucleo.js,
   con huecos de elegir: {{correcta|falsa|falsa}}, siempre la correcta
   primero (la app las baraja). En los de sí o no hay una sola falsa. Son
   los datos que el tribunal cambia para hacer las opciones falsas.
   Formato: { [clave del artículo]: ["frase con {{huecos}}", ...] }.
   Si dos huecos de una misma lista son intercambiables, ninguno lleva
   como falsa la correcta del otro. Las frases salen de las explicaciones
   de las preguntas y de las reglas de los repasos de 15 minutos, ya
   comprobadas con el texto de cada tema (vigente el 21-05-2026).
   ================================================================== */
import general from "./tarjetas/general.js";
import medio from "./tarjetas/medio.js";
import final from "./tarjetas/final.js";

export const TARJETAS = { ...general, ...medio, ...final };
