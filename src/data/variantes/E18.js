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
  {
    "id": "E18-F02",
    "tema": "E18",
    "variante_de": "R-NAV26-063",
    "q": "Una vivienda existente cuenta con una sala de estar que contiene la cocina en el mismo espacio, de 11 m²; dos dormitorios, de 8 m² y 6 m²; y un aseo de 1,5 m² con inodoro, lavabo y ducha. Según el artículo 11 del anexo I del Decreto Foral 142/2004, de 22 de marzo, por el que se regulan las condiciones mínimas de habitabilidad de las viviendas en la Comunidad Foral de Navarra, ¿qué pieza no alcanza la superficie mínima?",
    "o": [
      "El aseo.",
      "El dormitorio de 6 m².",
      "El dormitorio de 8 m².",
      "La sala de estar con cocina."
    ],
    "c": 3,
    "exp": "DF 142/2004, anexo I, art. 11.2.b): la sala de estar tendrá 9 m² como mínimo, pero «Si contiene la cocina en el mismo espacio, tendrá una superficie mínima de 12 m²». Con 11 m² no llega (d). Lo demás cumple justo: el primer dormitorio pide 8 m² (c) y los siguientes, 6 m² (b) (art. 11.2.c), y el aseo, una «superficie no menor de 1,5 m²» (a) (art. 11.2.d)."
  },
  {
    "id": "E18-F03",
    "tema": "E18",
    "variante_de": "R-NAV26-063",
    "q": "Conforme al artículo 11 del anexo I del Decreto Foral 142/2004, de 22 de marzo, por el que se regulan las condiciones mínimas de habitabilidad de las viviendas en la Comunidad Foral de Navarra, la cocina independiente de una vivienda existente tendrá una superficie útil mínima y permitirá inscribir un rectángulo de:",
    "o": [
      "4 m²; 1,80 x 1,20 m.",
      "5 m²; 1,80 x 1,20 m.",
      "4 m²; 3,00 x 1,60 m.",
      "5 m²; 3,00 x 1,60 m."
    ],
    "c": 1,
    "exp": "DF 142/2004, anexo I, art. 11.2.a): la cocina, «Si es independiente será de, al menos, 5 m² de superficie útil. Deberá poderse inscribir en su interior un rectángulo de 1,80 x 1,20 m» (b). Los 4 m² de a) y c) son la superficie mínima del patio al que solo abren cocinas (anexo I, art. 7.2). El rectángulo de 3 x 1,60 m de c) y d) es el que se pide a la cocina de la vivienda nueva (anexo II, art. 14.1)."
  },
  {
    "id": "E18-F04",
    "tema": "E18",
    "variante_de": "R-EST22-059",
    "q": "De acuerdo con el artículo 7.3 del anexo I del Decreto Foral 142/2004, de 22 de marzo, por el que se regulan las condiciones mínimas de habitabilidad de las viviendas en la Comunidad Foral de Navarra, los patios cubiertos de las viviendas existentes se admiten cuando, además de cumplir las dimensiones mínimas, cuentan con una superficie de ventilación permanente no inferior a:",
    "o": [
      "1 m².",
      "1,50 m².",
      "2 m².",
      "3 m²."
    ],
    "c": 2,
    "exp": "DF 142/2004, anexo I, art. 7.3: «Se admitirán patios existentes cubiertos cuando, además de cumplir las dimensiones mínimas, cuenten con una superficie de ventilación permanente de superficie no inferior a 2 m²» (c). El 1,50 de la b) es otra medida del artículo: las luces rectas, en metros, del patio al que solo abren cocinas (7.2). 1 y 3 m² no figuran en él."
  },
  {
    "id": "E18-F05",
    "tema": "E18",
    "variante_de": "R-EST22-059",
    "q": "Un patio descubierto de un edificio de viviendas existente tiene 4,50 m² de superficie y unas luces rectas de 1,60 m. Conforme al artículo 7 del anexo I del Decreto Foral 142/2004, de 22 de marzo, por el que se regulan las condiciones mínimas de habitabilidad de las viviendas en la Comunidad Foral de Navarra, ¿qué piezas de las viviendas pueden abrir a él?",
    "o": [
      "Dormitorios y cocinas.",
      "Salas de estar y cocinas.",
      "Dormitorios y salas de estar.",
      "Únicamente cocinas."
    ],
    "c": 3,
    "exp": "DF 142/2004, anexo I, art. 7.2: «Cuando al patio sólo abran cocinas podrán tener una superficie mínima de 4 m² y luces rectas de 1,50 m». Ese patio cumple esas dos medidas, así que solo sirve para cocinas (d). En cuanto abre un dormitorio o una sala de estar, el art. 7.1 pide 6 m², un círculo inscribible de 2 m de diámetro y luces rectas de 2 m, y el patio no llega; por eso fallan a), b) y c)."
  },
  {
    "id": "E18-F06",
    "tema": "E18",
    "variante_de": "R-NOA22B-027",
    "q": "Según el artículo 2.2.d) del Decreto Foral 142/2004, de 22 de marzo, por el que se regulan las condiciones mínimas de habitabilidad de las viviendas en la Comunidad Foral de Navarra, el contenido del informe previo de habitabilidad se referirá exclusivamente al cumplimiento de las condiciones mínimas de habitabilidad y:",
    "o": [
      "De la normativa urbanística.",
      "De las ordenanzas municipales de edificación.",
      "De la normativa de protección contra incendios.",
      "Del Código Técnico de la Edificación."
    ],
    "c": 3,
    "exp": "DF 142/2004, art. 2.2.d): el «contenido se referirá exclusivamente al cumplimiento de las condiciones mínimas de habitabilidad y del Código Técnico de la Edificación» (d). La normativa urbanística (a) queda fuera: el art. 2.1 advierte de que cumplir las condiciones de habitabilidad «no presupone» cumplirla. Las ordenanzas municipales (b) y una normativa de incendios aparte (c) no se mencionan."
  },
  {
    "id": "E18-F07",
    "tema": "E18",
    "variante_de": "R-NOA22B-027",
    "q": "De acuerdo con el artículo 2.2 del Decreto Foral 142/2004, de 22 de marzo, por el que se regulan las condiciones mínimas de habitabilidad de las viviendas en la Comunidad Foral de Navarra, en las viviendas protegidas la cédula de calificación definitiva:",
    "o": [
      "Equivale a la cédula de habitabilidad de clase A.",
      "Equivale a la cédula de habitabilidad de clase B.",
      "Equivale a la cédula provisional de habitabilidad.",
      "Exige obtener además la cédula de habitabilidad."
    ],
    "c": 0,
    "exp": "DF 142/2004, art. 2.2: se exceptúan de la cédula de habitabilidad las viviendas protegidas y las rehabilitadas con protección pública «que cuenten con cédula de calificación definitiva, documento equivalente a estos efectos a la cédula de habitabilidad de clase A» (a). No equivale a la de clase B (b), propia de las segundas renovaciones y de las viviendas existentes sin cédula, ni a la provisional (c), que es excepcional y dura 9 meses. Tampoco hace falta pedir las dos (d): para eso es equivalente."
  },
  {
    "id": "E18-F08",
    "tema": "E18",
    "variante_de": "E18-02",
    "q": "Una vivienda tuvo cédula de habitabilidad de clase A, que venció hace tres años, y ahora se solicita su primera renovación. Conforme al artículo 7 del Decreto Foral 142/2004, de 22 de marzo, por el que se regulan las condiciones mínimas de habitabilidad de las viviendas en la Comunidad Foral de Navarra, ¿qué cédula le corresponde y con qué vigencia?",
    "o": [
      "De clase A, por 30 años.",
      "De clase A, por 10 años.",
      "De clase B, por 30 años.",
      "De clase B, por 10 años."
    ],
    "c": 0,
    "exp": "DF 142/2004, art. 7.1: la clase A «se mantendrá en la primera renovación, salvo lo previsto en el número 2», y su vigencia es de 30 años (a). Ese número 2 pasa a clase B la primera renovación «cuando no se hubiera efectuado dentro de un plazo de cinco años a partir del vencimiento»; aquí solo han pasado tres, así que no se aplica (d). La b) y la c) cambian las vigencias: la clase A dura 30 años y la B, 10."
  },
  {
    "id": "E18-F09",
    "tema": "E18",
    "variante_de": "E18-02",
    "q": "Conforme al artículo 7.3 del Decreto Foral 142/2004, de 22 de marzo, por el que se regulan las condiciones mínimas de habitabilidad de las viviendas en la Comunidad Foral de Navarra, la vigencia de la cédula provisional, que se condiciona a la realización de obras de adecuación, será de:",
    "o": [
      "3 meses.",
      "6 meses.",
      "9 meses.",
      "12 meses."
    ],
    "c": 2,
    "exp": "DF 142/2004, art. 7.3: el otorgamiento de la cédula provisional «será excepcional y se condicionará a la realización de obras que adecuen la vivienda o el edificio a las condiciones mínimas de habitabilidad dentro del plazo de vigencia de la misma. Su vigencia será de 9 meses» (c). Vencido el plazo, los contratos de suministro de vivienda quedan sin validez. Los 3, 6 y 12 meses no figuran en el artículo."
  },
  {
    "id": "E18-F10",
    "tema": "E18",
    "variante_de": "R-NAV23-074",
    "q": "Los apartados 4 y 5 del artículo 3 del Decreto Foral 142/2004, de 22 de marzo, por el que se regulan las condiciones mínimas de habitabilidad de las viviendas en la Comunidad Foral de Navarra permiten eximir de alguna condición de los anexos II y I cuando se dan determinadas circunstancias. ¿Cuántas de las previstas en cada apartado deben concurrir?",
    "o": [
      "En el anexo II, todas; en el anexo I, basta una.",
      "En el anexo II, basta una; en el anexo I, basta una.",
      "En el anexo II, basta una; en el anexo I, todas.",
      "En el anexo II, todas; en el anexo I, todas."
    ],
    "c": 2,
    "exp": "DF 142/2004, art. 3.4 y 3.5: del anexo II se puede eximir «cuando concurran una o varias» de sus circunstancias (imposibilidad o desproporcionada dificultad, obra nueva en un centro histórico cuya parcelación lo impida o diseño bioclimático); del anexo I, solo «cuando concurran conjuntamente» las suyas (construcción anterior al 1 de marzo de 1944 y residente propietario con uso habitual desde antes del 1 de julio de 1985). Es la c). En los dos casos, por Resolución del Director General."
  },
  {
    "id": "E18-F11",
    "tema": "E18",
    "variante_de": "R-NAV23-074",
    "q": "Para eximir de alguna condición del anexo I conforme al artículo 3.5 del Decreto Foral 142/2004, de 22 de marzo, por el que se regulan las condiciones mínimas de habitabilidad de las viviendas en la Comunidad Foral de Navarra, el derecho de propiedad del residente sobre la construcción y su uso como alojamiento habitual deben acreditarse desde fecha anterior al:",
    "o": [
      "1 de marzo de 1944.",
      "1 de marzo de 1964.",
      "1 de julio de 1985.",
      "1 de julio de 2004."
    ],
    "c": 2,
    "exp": "DF 142/2004, art. 3.5.b): el derecho de propiedad del residente y su utilización «por él mismo como alojamiento habitual, ambas circunstancias desde fecha anterior al 1 de julio de 1985» (c). El 1 de marzo de 1944 (a) es la otra fecha del apartado: la construcción debe ser anterior a ella (3.5.a). Las de b) y d) no figuran en él. El 1 de julio de 1985 vuelve a salir en el art. 9.3, para las obras que se declaran al pedir la cédula de clase B."
  },
  {
    "id": "E18-F12",
    "tema": "E18",
    "variante_de": "R-NAV22-020",
    "q": "Si el solicitante de una cédula de clase A no puede aportar por causas justificadas el certificado de final de obra, el Departamento requerirá a los técnicos directores para que lo aporten, conforme al artículo 9.2.a) del Decreto Foral 142/2004, de 22 de marzo, por el que se regulan las condiciones mínimas de habitabilidad de las viviendas en la Comunidad Foral de Navarra, en el plazo de:",
    "o": [
      "10 días hábiles.",
      "15 días hábiles.",
      "20 días hábiles.",
      "30 días hábiles."
    ],
    "c": 1,
    "exp": "DF 142/2004, art. 9.2.a): el Departamento «requerirá a los técnicos directores de obra para que lo aporten en el plazo de los 15 días hábiles siguientes al de la notificación del requerimiento» (b). Si vence sin que lo aporten, puede seguir el expediente con un informe de inspección de sus propios servicios técnicos. Los otros plazos no figuran en el artículo."
  },
  {
    "id": "E18-F13",
    "tema": "E18",
    "variante_de": "R-NAV22-020",
    "q": "Entre los documentos para obtener la cédula de clase B, el artículo 9.3.c) del Decreto Foral 142/2004, de 22 de marzo, por el que se regulan las condiciones mínimas de habitabilidad de las viviendas en la Comunidad Foral de Navarra exige una declaración jurada de que no se han efectuado obras que alteren las condiciones de habitabilidad de la vivienda o su superficie después del:",
    "o": [
      "1 de marzo de 1944.",
      "1 de julio de 1975.",
      "1 de julio de 1985.",
      "1 de marzo de 2004."
    ],
    "c": 2,
    "exp": "DF 142/2004, art. 9.3.c): «Declaración jurada del solicitante indicando que no se han efectuado obras en la vivienda que alteren sus condiciones de habitabilidad o su superficie después del 1 de julio de 1985» (c). Si ha habido obras con proyecto técnico desde esa fecha, se aportan los proyectos (9.3.d). El 1 de marzo de 1944 (a) es la fecha de la construcción en la exención del anexo I (3.5.a). Las otras dos no figuran en el decreto."
  },
  {
    "id": "E18-F14",
    "tema": "E18",
    "variante_de": "R-NAV20-089",
    "q": "Una vivienda existente tiene una cocina independiente de 5 m², una sala de estar de 9 m², un dormitorio de 8 m² y un aseo de 1,5 m² al que se entra directamente desde la cocina. Cada pieza permite inscribir la figura mínima exigida. Conforme al artículo 11 del anexo I del Decreto Foral 142/2004, de 22 de marzo, por el que se regulan las condiciones mínimas de habitabilidad de las viviendas en la Comunidad Foral de Navarra, ¿qué condición se incumple?",
    "o": [
      "La superficie de la cocina.",
      "La superficie de la sala de estar.",
      "La superficie del aseo.",
      "El acceso al aseo."
    ],
    "c": 3,
    "exp": "DF 142/2004, anexo I, art. 11.2.d): «Ninguna dependencia que contenga el inodoro tendrá acceso directo a cocina» (d). Las superficies cumplen justas: cocina independiente, al menos 5 m² (a); sala de estar sin cocina, 9 m² (b), que serían 12 m² si la contuviera; aseo, no menor de 1,5 m² (c). También cumple el dormitorio: el primero, 8 m²; los demás, 6 m²."
  },
  {
    "id": "E18-F15",
    "tema": "E18",
    "variante_de": "R-NOA22B-027",
    "q": "Conforme a lo establecido en el artículo 2.2 del Decreto Foral 142/2004, de 22 de marzo, por el que se regulan las condiciones mínimas de habitabilidad de las viviendas en la Comunidad Foral de Navarra, no podrán suscribirse ni mantenerse válidamente contratos de agua, gas o electricidad en la modalidad de suministros para vivienda cuando no se cuente con:",
    "o": [
      "Licencia de primera utilización.",
      "Certificado final de obra.",
      "Cédula de habitabilidad en vigor.",
      "Libro del Edificio."
    ],
    "c": 2,
    "exp": "DF 142/2004, art. 2.2.b): no pueden suscribirse ni mantenerse esos contratos «cuando no se cuente con cédula de habitabilidad en vigor» (c). Es la misma cédula que exigen notarios, registradores y agentes inmobiliarios (letra c). Ojo con el verbo «mantenerse»: también afecta a los contratos ya firmados si la cédula deja de estar en vigor. El artículo no menciona la licencia de primera utilización (a), el certificado final de obra (b) ni el Libro del Edificio (d)."
  },
];
