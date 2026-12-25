// Variantes de fallos del tema E19: preguntas nuevas sobre el mismo artículo que la original
// indicada en variante_de. Ver la explicación en src/data/variantes.js.
export default [
  {
    "id": "E19-F01",
    "tema": "E19",
    "variante_de": "E19-14",
    "subtema": "Tendederos (art. 17)",
    "tipo": "SEL",
    "q": "Conforme al anexo II del Decreto Foral 142/2004, de 22 de marzo, por el que se regulan las condiciones mínimas de habitabilidad de las viviendas en la Comunidad Foral de Navarra, la cifra de 1,20 m² es el mínimo que se exige:",
    "o": [
      "A la superficie en planta del propio tendedero cerrado.",
      "A la apertura de la escalera a espacio exterior en cada planta.",
      "Al hueco practicable al exterior del tendedero cerrado.",
      "A la ventilación permanente en la coronación del patio tendedero."
    ],
    "c": 2,
    "exp": "Anexo II del Decreto Foral 142/2004, artículo 17.4: el tendedero cerrado «Dispondrá de un hueco practicable al exterior de no menos de 1,20 m² y tendrá prevista la evacuación de agua» (c). La a) confunde ese hueco con el propio tendedero cerrado, cuya superficie mínima es de 2,4 m² (art. 17.4). La b) es la apertura de la escalera a espacio exterior, que «tendrá una superficie mínima de 1 m² en cada planta y rosca completa de escalera», con 0,3 m² practicables para ventilación (art. 6.3.1). La d) es de los patios tendedero que se admiten en obras de rehabilitación (art. 17.6): cuentan con «una superficie mínima de ventilación permanente en su coronación de 2 m²» y una toma de aire del exterior en la planta más baja de 0,10 m² (art. 17.7)."
  },
  {
    "id": "E19-F02",
    "tema": "E19",
    "variante_de": "R-NAV20-095",
    "subtema": "Garajes: rampas de acceso (art. 8.2.3)",
    "tipo": "SUP",
    "q": "Conforme a lo establecido en el artículo 8 del anexo II del Decreto Foral 142/2004, de 22 de marzo, por el que se regulan las condiciones mínimas de habitabilidad de las viviendas en la Comunidad Foral de Navarra, la rampa de acceso al garaje de nueva creación de un edificio de viviendas tiene un tramo curvo con un radio de curvatura en el eje de 14 m. En ese tramo, medidas en el eje, la anchura es de 3,60 m y la pendiente del 16 %. ¿Qué parámetro del tramo curvo incumple el artículo?",
    "o": [
      "La pendiente.",
      "La anchura.",
      "El radio de curvatura en el eje.",
      "Ninguno de los tres."
    ],
    "c": 0,
    "exp": "Anexo II del Decreto Foral 142/2004, artículo 8.2.3: «Las rampas de acceso tendrán una anchura mínima de 3 m en sus tramos rectos, con una pendiente máxima del 20%. En los tramos curvos con radio de curvatura inferior a 20 m, la anchura mínima será de 3.5 m y la pendiente máxima del 15%, medidos ambos en el eje de cada dirección. El radio mínimo de curvatura en el eje será de 6 m». El tramo tiene un radio de 14 m, inferior a 20 m, así que se le aplican las condiciones de los tramos curvos, y su pendiente del 16 % supera el máximo del 15 % (a). La anchura de 3,60 m cumple el mínimo de 3,5 m (b), y el radio de 14 m cumple el mínimo de 6 m en el eje (c): los 20 m no son un radio mínimo, sino el umbral por debajo del cual rigen las condiciones de los tramos curvos. La d) no es correcta porque la pendiente incumple: un 16 % solo sería admisible en un tramo recto, cuyo máximo es del 20 %."
  },
];
