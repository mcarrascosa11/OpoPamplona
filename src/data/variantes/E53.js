// Variantes de fallos del tema E53: preguntas nuevas sobre el mismo artículo que la original
// indicada en variante_de. Ver la explicación en src/data/variantes.js.
export default [
  {
    "id": "E53-F01",
    "tema": "E53",
    "variante_de": "E53-39",
    "q": "Conforme a lo establecido en el artículo 31 de la Normativa Urbanística General del Plan Municipal de Pamplona (Texto Refundido aprobado por Acuerdo del Ayuntamiento de Pamplona de 18 de enero de 2008), ¿en cuál de los siguientes casos no es de aplicación la exigencia de previsión del número de plazas de aparcamiento, salvo que la Normativa Urbanística Particular prevea lo contrario?",
    "o": [
      "En las parcelas con uso exclusivo «Comercial» u «Oficinas».",
      "En las parcelas con otros usos mezclados con el «Residencial».",
      "En las parcelas con uso exclusivo «Residencial Unifamiliar».",
      "En las parcelas con uso «Dotacional», público o privado."
    ],
    "c": 3,
    "exp": "Normativa Urbanística General del Plan Municipal de Pamplona, art. 31.C): «La exigencia de previsión del número de plazas de aparcamiento no será de aplicación a las dotaciones, salvo que la Normativa Urbanística Particular prevea lo contrario», y el apartado trata igual a las dotaciones públicas y a las privadas (d). En los otros tres casos la exigencia sí se aplica, y la Normativa Urbanística Particular solo puede aumentarla: en las parcelas de uso exclusivo comercial u oficinas, una plaza por cada 100 m² construidos en los planeamientos que el Plan incorpora o por cada 75 m² en el resto de actuaciones (art. 31.A.3 y B.3) (a); en las de otros usos mezclados con el residencial, una plaza por vivienda (1,3 en el resto de actuaciones) más otra por cada 100 m² de uso distinto (art. 31.A.2 y B.2) (b); y la residencial unifamiliar es una parcela de uso exclusivo residencial, con la misma exigencia por vivienda, aunque pueda ubicar el garaje también en planta baja (art. 31.A.1 y B.1) (c)."
  },
  {
    "id": "E53-F02",
    "tema": "E53",
    "variante_de": "E53-39",
    "q": "Conforme a lo establecido en el artículo 31 de la Normativa Urbanística General del Plan Municipal de Pamplona (Texto Refundido aprobado por Acuerdo del Ayuntamiento de Pamplona de 18 de enero de 2008), se tramitan licencias para tres dotaciones: un centro cívico municipal y un colegio privado, cuya Normativa Urbanística Particular no dice nada sobre aparcamiento, y un polideportivo municipal, cuya Normativa Urbanística Particular exige plazas de aparcamiento. ¿En cuáles es exigible la previsión de un número de plazas de aparcamiento?",
    "o": [
      "Solo en el polideportivo municipal.",
      "En el colegio privado y en el polideportivo municipal.",
      "En las tres dotaciones.",
      "En ninguna de las tres dotaciones."
    ],
    "c": 0,
    "exp": "Normativa Urbanística General del Plan Municipal de Pamplona, art. 31.C): la exigencia de previsión del número de plazas de aparcamiento «no será de aplicación a las dotaciones, salvo que la Normativa Urbanística Particular prevea lo contrario», y el apartado se refiere por igual a las dotaciones públicas y a las privadas. En el centro cívico y en el colegio la Normativa Urbanística Particular no prevé nada, así que rige la regla general y no hay exigencia; en el polideportivo sí la prevé y entra en juego la salvedad. Por eso solo es exigible en el polideportivo (a). La b) somete el colegio a la exigencia por ser una dotación privada, distinción que el artículo no hace; la c) aplica la exigencia a todas, como si las dotaciones siguieran el régimen de las parcelas residenciales o terciarias del art. 31.A y B; y la d) ignora la salvedad a favor de la Normativa Urbanística Particular. Si se instala garaje en una dotación, solo puede ir en planta de sótano bajo la edificación y siempre que no impida la actividad dotacional (art. 31.C)."
  },
];
