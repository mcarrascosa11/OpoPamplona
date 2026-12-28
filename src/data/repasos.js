/* ==================================================================
   REPASO DE 15 MINUTOS POR TEMA
   Hoja corta para leer antes del test del día (paso 1 de «Hoy toca»).
   No sustituye al resumen: recoge solo las reglas que Marcos más falla
   (sus preguntas falladas y sus variantes) y los artículos que más
   preguntan los exámenes reales, cada una con la trampa típica.
   Formato de src/data/repasos/<TEMA>.js:
     export default {
       tema: "E29",
       actualizado: "AAAA-MM-DD",
       reglas: [ { titulo, art, regla, trampa }, ... ], // 12–15
         titulo: de qué va, en palabras de la calle («Plazo para
         recibir la obra»), sin dar el dato ni citar el artículo.
         regla: en MAYÚSCULAS y con cifras solo lo que hay que
         recordar (se tapa); el contexto va en minúsculas o como
         etiqueta con dos puntos («RETRACTO: …»), que no se tapa.
       tablas: [ { titulo, columnas, filas } ],       // 1–3
     };
   Cada dato está comprobado en el texto del tema (temas/), vigente
   el 21-05-2026. Orden de los imports: G1–G13, E1–E59.
   ================================================================== */
import G6 from "./repasos/G6.js";
import G7 from "./repasos/G7.js";
import E1 from "./repasos/E1.js";
import E3 from "./repasos/E3.js";
import E13 from "./repasos/E13.js";
import E19 from "./repasos/E19.js";
import E29 from "./repasos/E29.js";
import E30 from "./repasos/E30.js";
import E31 from "./repasos/E31.js";
import E51 from "./repasos/E51.js";
import E53 from "./repasos/E53.js";

export const REPASOS = { G6, G7, E1, E3, E13, E19, E29, E30, E31, E51, E53 };
