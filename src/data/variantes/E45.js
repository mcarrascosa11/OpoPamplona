// Variantes de fallos del tema E45: preguntas nuevas sobre el mismo artículo que la original
// indicada en variante_de. Ver la explicación en src/data/variantes.js.
export default [
  {
    "id": "E45-F01",
    "tema": "E45",
    "variante_de": "E45-02",
    "subtema": "Isletas de refugio",
    "tipo": "SEL",
    "q": "Según la Orden TMA/851/2021, de 23 de julio, por la que se desarrolla el documento técnico de condiciones básicas de accesibilidad y no discriminación para el acceso y la utilización de los espacios públicos urbanizados, en un paso de peatones de trazado perpendicular a la acera, que el itinerario peatonal del punto de cruce supere la distancia de 14,00 m obliga, en todo caso, a:",
    "o": [
      "Señalizar el paso con franjas-guía de pavimento táctil indicador.",
      "Ampliar la acera hacia la calzada para reducir la distancia de cruce.",
      "Disponer una isleta de refugio intermedia entre las calzadas.",
      "Regular el semáforo para permitir el cruce completo de la calzada."
    ],
    "c": 2,
    "exp": "Orden TMA/851/2021, de 23 de julio (documento técnico de accesibilidad en espacios públicos urbanizados), anexo. Art. 22.4: «Será preciso instalar una isleta de refugio intermedia, en todo caso, cuando el itinerario peatonal del punto de cruce supere la distancia de 14,00 m» (c). La a) es la regla del art. 46.5: las franjas-guía de pavimento táctil indicador, de entre 20 y 40 cm de ancho, se exigen «Cuando el trazado de pasos de peatones no sea perpendicular a las aceras y la distancia a recorrer sea superior a 8,00 m», y aquí el paso es perpendicular. La b) es una posibilidad, no una obligación: cuando exista una zona de aparcamiento colindante a la acera u otra circunstancia que lo permita, la acera «se podrá ampliar hacia la calzada», minimizando las distancias de cruce (art. 20.11). La d) es la consecuencia del art. 22.3 para las isletas de menos de 1,80 m en el sentido de la marcha, que no son aptas para el refugio: se hacen al nivel de la calzada, sin señalización táctil, y «las señales del semáforo se regularán para permitir el cruce completo de la calzada»."
  },
  {
    "id": "E45-F02",
    "tema": "E45",
    "variante_de": "R-NOA22A-047",
    "q": "Conforme al artículo 14 del anexo de la Orden TMA/851/2021, de 23 de julio, por la que se desarrolla el documento técnico de condiciones básicas de accesibilidad y no discriminación para el acceso y la utilización de los espacios públicos urbanizados, una rampa vinculada a un itinerario peatonal accesible debe salvar un desnivel de 0,36 m con un único tramo, sin rellanos intermedios. ¿Cuál es la menor longitud en proyección horizontal con la que puede proyectarse ese tramo?",
    "o": [
      "3,00 m.",
      "3,60 m.",
      "4,00 m.",
      "4,50 m."
    ],
    "c": 3,
    "exp": "Orden TMA/851/2021, anexo, art. 14.2.c): «La pendiente longitudinal máxima será del 10% para tramos de hasta 3,00 m de longitud, y del 8% para tramos de hasta 9,00 m de longitud, medidos en proyección horizontal»; y la longitud máxima del tramo en proyección horizontal es de 9,00 m (art. 14.2.b). Con un tramo de hasta 3,00 m y el 10 % solo se salvan 0,30 m, así que para 0,36 m el tramo tiene que ser más largo y su pendiente no puede pasar del 8 %: 0,36 / 0,08 = 4,50 m (d), dentro del límite de 9,00 m. La a) supondría una pendiente del 12 %, por encima de cualquier límite del artículo: el 12 % hasta 3 m es la tolerancia para edificios EXISTENTES del DA DB-SUA/2 (tabla 2), no vale en la calle. La b) aplica el 10 % a un tramo de 3,60 m, que supera los 3,00 m en los que se admite esa pendiente. La c) supondría un 9 %, también excesivo para un tramo de más de 3,00 m."
  },
];
