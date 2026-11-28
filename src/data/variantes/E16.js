// Variantes de fallos del tema E16: preguntas nuevas sobre el mismo artículo que la original
// indicada en variante_de. Ver la explicación en src/data/variantes.js.
export default [
  {
    "id": "E16-F01",
    "tema": "E16",
    "variante_de": "E16-04",
    "q": "Conforme a lo establecido en el artículo 45.3.a) del Decreto Foral 61/2013, de 18 de septiembre, por el que se regulan las actuaciones protegibles en materia de vivienda, un edificio residencial de 70 años, sin protección patrimonial y sin derribos previstos por el planeamiento, tiene 1.200 m² de forjados horizontales sin contar la cubierta, que mide otros 300 m². Si la cubierta no se toca, ¿cuál es la superficie máxima de forjados horizontales que puede sustituir una rehabilitación sin que haya vaciado interior?",
    "o": [
      "600 m².",
      "720 m².",
      "750 m².",
      "840 m²."
    ],
    "c": 1,
    "exp": "Decreto Foral 61/2013, art. 45.3.a): hay vaciado interior «cuando se demuele, superpone o sustituye más del 60% de la superficie de los forjados horizontales, excluidos de dicho cómputo la cubierta del edificio y los derribos que, en su caso, prevea el planeamiento urbanístico». El cómputo se hace sobre los 1.200 m² de forjados, sin la cubierta: el 60 % son 720 m², y como el vaciado exige superar ese porcentaje, sustituir 720 m² todavía no es vaciado (b). 600 m² (a) es el 50 % de los forjados, la proporción mínima de superficie útil destinada a vivienda del art. 45.1.a), no el umbral del vaciado. 750 m² (c) resulta de aplicar ese 50 % sobre 1.500 m², sumando la cubierta, que está excluida del cómputo. 840 m² (d) es el 70 %, la proporción de edificios de más de 50 años que exige el art. 54.2 para declarar un Área de Rehabilitación Preferente. Por encima del 60 % el artículo solo admite vaciados en edificios residenciales de más de 100 años que reúnan además las condiciones de deterioro, conservación de fachadas y protección patrimonial que enumera, y el del supuesto tiene 70 años."
  },
];
