// Variantes de fallos del tema E18: preguntas nuevas sobre el mismo artículo que la original
// indicada en variante_de. Ver la explicación en src/data/variantes.js.
export default [
  {
    "id": "E18-F01",
    "tema": "E18",
    "variante_de": "R-NAV26-064",
    "subtema": "Anexo I: patios",
    "tipo": "SUP",
    "q": "Conforme a lo establecido en el artículo 7 del anexo I del Decreto Foral 142/2004, de 22 de marzo, por el que se regulan las condiciones mínimas de habitabilidad de las viviendas en la Comunidad Foral de Navarra, para obtener la cédula de habitabilidad de una vivienda existente se revisa un patio descubierto de 6,50 m² al que abren un dormitorio y la cocina; en él puede inscribirse un círculo de 2 m de diámetro y sus luces rectas son de 1,60 m. Ese patio:",
    "o": [
      "Cumple, porque al abrir a él la cocina bastan unas luces rectas de 1,50 m.",
      "No cumple, porque al abrir a él un dormitorio las luces rectas mínimas son de 2 m.",
      "Cumple, porque las luces rectas de 2 m se exigen cuando al patio abre la sala de estar.",
      "No cumple, porque al abrir a él un dormitorio su superficie mínima es de 8 m²."
    ],
    "c": 1,
    "exp": "Decreto Foral 142/2004, anexo I, artículo 7.1: «Los patios a los que abran dormitorios o salas de estar tendrán una superficie mínima de 6 m² y en ellos se podrá inscribir un círculo de 2 m de diámetro. Las luces rectas mínimas serán de 2 m». Al patio abre un dormitorio, así que necesita 2 m de luces rectas y con 1,60 m no cumple (b). La a) aplica el art. 7.2, que rebaja la exigencia a 4 m² y luces rectas de 1,50 m solo «Cuando al patio sólo abran cocinas», y aquí abre también un dormitorio. La c) es falsa: los 2 m se exigen por igual a los patios a los que abren dormitorios o salas de estar. La d) acierta en que no cumple, pero no por la superficie: el patio tiene 6,50 m² y el mínimo es de 6 m²; los 8 m² son la superficie mínima del dormitorio (art. 11.2.c), no la del patio. Como el patio es descubierto, no entra en juego el art. 7.3 (patios existentes cubiertos con ventilación permanente no inferior a 2 m²)."
  },
];
