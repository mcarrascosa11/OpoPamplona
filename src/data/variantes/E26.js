// Variantes de fallos del tema E26: preguntas nuevas sobre el mismo artículo que la original
// indicada en variante_de. Ver la explicación en src/data/variantes.js.
export default [
  {
    "id": "E26-F01",
    "tema": "E26",
    "variante_de": "E26-15",
    "subtema": "Entrega del Libro del Edificio (art. 16)",
    "tipo": "SUP",
    "q": "Conforme a lo establecido en el artículo 16 del Decreto Foral 322/2000, de 2 de octubre, por el que se regula el Libro del Edificio, una promotora termina un edificio de viviendas que conserva en su propiedad para destinarlo al alquiler. El certificado final de obras se firma el 20 de enero y la licencia de primera utilización se obtiene el 10 de marzo. ¿Hasta qué fecha, como máximo, deberá efectuarse la formalización del Libro del Edificio?",
    "o": [
      "Hasta el 20 de marzo.",
      "Hasta el 10 de abril.",
      "Hasta el 10 de mayo.",
      "Hasta el 20 de abril."
    ],
    "c": 2,
    "exp": "Decreto Foral 322/2000, artículo 16.6: «Cuando el edificio quede como propiedad del promotor, la formalización del Libro del Edificio deberá efectuarse en el plazo de dos meses desde la obtención de la licencia de primera utilización». Dos meses desde el 10 de marzo llevan al 10 de mayo (c). La a) cuenta los dos meses desde el certificado final de obras, que no es el momento que fija el precepto. La b) aplica un mes, que es el plazo del art. 2.3 para registrar en el libro las operaciones de mantenimiento, reforma o rehabilitación y para incorporar al archivo los documentos desde que se obtienen. La d) cuenta tres meses desde el certificado final de obras: ni el plazo ni el momento de inicio son los del precepto. Los otros dos meses del art. 16 son los del acta de recepción cuando la comunidad de propietarios pide el libro al promotor (art. 16.3), que no es el caso."
  },
  {
    "id": "E26-F02",
    "tema": "E26",
    "variante_de": "E26-07",
    "q": "El informe de evaluación de un edificio recoge deficiencias graves que no representan peligro para los usuarios ni los viandantes, pero cuya subsanación precisa un plazo superior a un año. Conforme al artículo 8 del Decreto Foral 108/2014, de 12 de noviembre, por el que se regula el informe de evaluación de los edificios, el edificio se calificará como:",
    "o": [
      "Apto.",
      "Apto con deficiencias leves.",
      "No apto provisionalmente.",
      "No apto."
    ],
    "c": 3,
    "exp": "DF 108/2014, art. 8.d): «Igualmente resultará no apto el que cuente con deficiencias graves para cuya subsanación sea preciso un plazo superior a un año» (d). Para ser «no apto provisionalmente» (c) hacen falta dos cosas: un plazo de subsanación inferior a un año y que no haya peligro (8.c); aquí falla la primera. Con deficiencias graves no cabe «apto» (a) ni «apto con deficiencias leves» (b), que solo admite las que afectan al mantenimiento."
  },
  {
    "id": "E26-F03",
    "tema": "E26",
    "variante_de": "E26-07",
    "q": "Subsanadas en plazo las deficiencias de un edificio calificado como no apto provisionalmente, para alcanzar la condición de apto el artículo 8 del Decreto Foral 108/2014, de 12 de noviembre, por el que se regula el informe de evaluación de los edificios exige una nueva evaluación:",
    "o": [
      "Limitada a las deficiencias recogidas en el informe inicial.",
      "Completa del edificio y de sus elementos comunes.",
      "Limitada a la estructura y a la cimentación del edificio.",
      "Completa del edificio, transcurrido un año desde las obras."
    ],
    "c": 0,
    "exp": "DF 108/2014, art. 8.c): la condición de apto o apto con deficiencias leves se alcanza cuando, subsanadas las deficiencias en el plazo establecido «y tras nueva evaluación limitada a las deficiencias recogidas en el informe inicial, se certifique que se han efectuado las reparaciones exigidas» (a). No hay que repetir la evaluación entera (b), ni se centra en la estructura (c), ni hay que esperar un año (d)."
  },
];
