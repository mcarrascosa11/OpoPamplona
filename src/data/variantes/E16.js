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
  {
    "id": "E16-F02",
    "tema": "E16",
    "variante_de": "E16-02",
    "q": "Conforme a lo establecido en el artículo 45.1.a) del Decreto Foral 61/2013, de 18 de septiembre, por el que se regulan las actuaciones protegibles en materia de vivienda, un edificio tiene un sótano con 400 m² útiles de garaje, una planta baja con 200 m² útiles de locales comerciales y unas plantas alzadas con 1.000 m² útiles que se reparten entre viviendas y oficinas. Para que puedan ser protegibles unas obras de adecuación estructural del edificio, ¿qué superficie útil pueden ocupar, como máximo, las oficinas de las plantas alzadas?",
    "o": [
      "200 m².",
      "300 m².",
      "400 m².",
      "500 m²."
    ],
    "c": 3,
    "exp": "Decreto Foral 61/2013, art. 45.1.a): las actuaciones protegibles de rehabilitación pueden tener por objeto «Obtener o mejorar la adecuación estructural, funcional o ambas de un edificio en el que el cincuenta por ciento, al menos, de su superficie útil total, deducidas la planta baja y las superficies bajo rasante, se destine a vivienda». Se deducen el sótano (400 m²) y la planta baja (200 m²), y el 50 % se calcula sobre los 1.000 m² de las plantas alzadas: al menos 500 m² han de ser vivienda, así que las oficinas pueden ocupar hasta 500 m² (d). La c), 400 m², resulta de exigir el 60 %, que es la proporción de forjados que define el vaciado interior (art. 45.3.a), o de no deducir la planta baja (50 % de 1.200 m²). La b), 300 m², resulta de exigir el 70 %, que es la proporción de edificios de más de 50 años del art. 54.2 para declarar un Área de Rehabilitación Preferente, o de no deducir el sótano (50 % de 1.400 m²). La a), 200 m², resulta de no deducir ni el sótano ni la planta baja (50 % de 1.600 m²)."
  },
];
