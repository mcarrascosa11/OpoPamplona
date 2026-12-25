/* ==================================================================
   EXPLICACIONES COMPLETAS Y AJUSTES DE LAS PREGUNTAS DE EXÁMENES REALES
   El campo exp de cada pregunta real (src/data/reales/<CODIGO>.js) solo
   da el examen, la letra de la plantilla y la referencia. La explicación
   completa (norma y artículo, por qué la correcta lo es y qué falla en
   cada opción) vive aparte, en src/data/explicacionesReales/<CODIGO>.js
   ({ id: texto }), y reales.js la pone en exp y pasa esa referencia a
   origen (la app la muestra debajo, en pequeño). Las
   letras citadas son las del orden original de las opciones (la app las
   muestra como «orig. x)» cuando baraja). Se escribieron contrastando
   cada pregunta con el texto vigente de su tema (diciembre de 2026).
   Van aparte para no tener que resubir los archivos de cada examen.
   RETIRADAS_REALES: preguntas retiradas en esa revisión (id → motivo),
   con el mismo efecto que estado:"retirada" en su archivo.
   ================================================================== */
import NAV26 from "./explicacionesReales/NAV26.js";
import ZIZ26 from "./explicacionesReales/ZIZ26.js";
import NAV26L from "./explicacionesReales/NAV26L.js";
import NAV23 from "./explicacionesReales/NAV23.js";
import NAV22 from "./explicacionesReales/NAV22.js";
import NOA22B from "./explicacionesReales/NOA22B.js";
import NOA22A from "./explicacionesReales/NOA22A.js";
import NAV20 from "./explicacionesReales/NAV20.js";
import MEL26 from "./explicacionesReales/MEL26.js";
import CAS26 from "./explicacionesReales/CAS26.js";
import CYL26 from "./explicacionesReales/CYL26.js";
import GRA26 from "./explicacionesReales/GRA26.js";
import VAL26 from "./explicacionesReales/VAL26.js";
import UA25 from "./explicacionesReales/UA25.js";
import GC25 from "./explicacionesReales/GC25.js";
import EXT24E from "./explicacionesReales/EXT24E.js";
import VAL24E from "./explicacionesReales/VAL24E.js";
import CAM19 from "./explicacionesReales/CAM19.js";
import CLM25 from "./explicacionesReales/CLM25.js";
import AND24 from "./explicacionesReales/AND24.js";
import AVI24 from "./explicacionesReales/AVI24.js";
import EXT22 from "./explicacionesReales/EXT22.js";
import MAD18 from "./explicacionesReales/MAD18.js";
import EST22 from "./explicacionesReales/EST22.js";
import ZAR25 from "./explicacionesReales/ZAR25.js";
import ATNAV25 from "./explicacionesReales/ATNAV25.js";
import ATUPNA25 from "./explicacionesReales/ATUPNA25.js";
import ATNAV23 from "./explicacionesReales/ATNAV23.js";
import ATNAV20 from "./explicacionesReales/ATNAV20.js";

export const EXPLICACIONES_REALES = { ...NAV26, ...ZIZ26, ...NAV26L, ...NAV23, ...NAV22, ...NOA22B, ...NOA22A, ...NAV20, ...MEL26, ...CAS26, ...CYL26, ...GRA26, ...VAL26, ...UA25, ...GC25, ...EXT24E, ...VAL24E, ...CAM19, ...CLM25, ...AND24, ...AVI24, ...EXT22, ...MAD18, ...EST22, ...ZAR25, ...ATNAV25, ...ATUPNA25, ...ATNAV23, ...ATNAV20 };

export const RETIRADAS_REALES = {
  "R-CAS26-039": "examen de Aragón; la clave se apoya en el inciso del art. 11.4.a del RDL 7/2015 que anuló la STC 143/2017",
  "R-ZIZ26-064": "respuesta oficial discutible: la a) de la plantilla trae una errata («VRN = VRN – depreciaciones»; la fórmula del art. 19.1 de la Orden ECO/805/2003 es VRN = VRB – depreciación física y funcional) y la d) (VRB = S + G + CC) coincide con la suma del art. 18.1 (valor del terreno + coste de la edificación + gastos necesarios)",
  "R-NAV20-075": "fuera del alcance del tema E1: la obligatoriedad del seguro decenal y la excepción del autopromotor de una única vivienda están en la disposición adicional segunda de la LOE, y el tema solo incluye los capítulos I a IV",
  "R-NAV26-062": "fuera del alcance del tema E25: la relación de trabajos con riesgos especiales está en el anexo II del RD 1627/1997, y el tema solo incluye los capítulos I a IV",
  "R-CYL26-012": "fuera del alcance del tema G5: la delegación de competencias (Ley 40/2015, arts. 8 y 9) es de la sección 2.ª del capítulo II del Título Preliminar, y el tema solo incluye la sección 1.ª",
  "R-UA25-046": "fuera del alcance del tema G5: la delegación de competencias (Ley 40/2015, art. 9.2) es de la sección 2.ª del capítulo II del Título Preliminar, y el tema solo incluye la sección 1.ª",
  "R-MEL26-045": "fuera del alcance del tema E28: pregunta por el número de artículo de la acción pública, y el art. 62 del TRLSRU es del Título VIII, del que el tema solo incluye el capítulo IV (Registro de la Propiedad)",
  "R-NOA22B-001": "pregunta defectuosa: en el cuestionario oficial dos opciones tienen exactamente el mismo texto y la plantilla da por buena solo una, así que acertarla sabiendo la respuesta depende del azar",
};

// Opciones puestas al día porque la ley cambió después del examen y habría dos correctas (id → las cuatro opciones,
// en su orden). El archivo del examen conserva las originales y la explicación avisa del cambio.
export const OPCIONES_REALES = {
  "R-ATNAV23-044": ["Régimen de arrendamiento.", "Régimen de propiedad.", "Régimen de cesión de propiedad.", "Régimen de arrendamiento asequible."],
};
