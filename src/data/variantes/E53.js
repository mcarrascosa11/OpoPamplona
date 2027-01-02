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
  {
    "id": "E53-F03",
    "tema": "E53",
    "variante_de": "E53-33",
    "q": "Conforme a lo establecido en el artículo 42 de la Normativa Urbanística General del Plan Municipal de Pamplona (Texto Refundido aprobado por Acuerdo del Ayuntamiento de Pamplona de 18 de enero de 2008), para una zona de suelo urbano el Plan Municipal prevé una reforma interior mediante un planeamiento pormenorizado que todavía no se ha aprobado. ¿Qué situación es y en qué categoría de suelo urbano se incluye?",
    "o": [
      "Zona de Nuevo Desarrollo («Z.N.»), en suelo urbano no consolidado por la urbanización.",
      "Zona de Ordenación Remitida («Z.O.R.»), en suelo urbano no consolidado por la urbanización.",
      "Zona de Nuevo Desarrollo («Z.N.»), en suelo urbano consolidado por la urbanización.",
      "Zona de Ordenación Remitida («Z.O.R.»), en suelo urbano consolidado por la urbanización."
    ],
    "c": 3,
    "exp": "Normativa Urbanística General del Plan Municipal de Pamplona, art. 42.1.c): la «Zona de Ordenación Remitida para la que el Plan Municipal prevé una reforma interior mediante un planeamiento pormenorizado que ordene y regule ese ámbito» se identifica como «Z.O.R.» y pertenece al SUELO URBANO CONSOLIDADO POR LA URBANIZACIÓN, junto con la «Z.» y la «Z.O.»; además, «En tanto no se apruebe el planeamiento pormenorizado se regula como si de una “Z.” se tratase» (d). La b) la lleva al suelo no consolidado por estar pendiente de planeamiento, pero los arts. 22 y 42 la incluyen en el consolidado. La a) y la c) la confunden con la «Z.N.», Zona de Nuevo Desarrollo, para la que el Plan prevé un desarrollo (no una reforma interior) mediante planeamiento pormenorizado; la «Z.N.» es suelo urbano no consolidado (art. 42.2.d), así que la c) falla además en la categoría."
  },
  {
    "id": "E53-F04",
    "tema": "E53",
    "variante_de": "E53-33",
    "q": "Conforme a lo establecido en el artículo 42 de la Normativa Urbanística General del Plan Municipal de Pamplona (Texto Refundido aprobado por Acuerdo del Ayuntamiento de Pamplona de 18 de enero de 2008), ¿cuántas de las siguientes situaciones pertenecen a la categoría de suelo urbano consolidado por la urbanización: Zona de Ordenación Remitida («Z.O.R.»), Zona («Z.»), Zona de Nuevo Desarrollo Ordenado («Z.N.O.») y Zona Ordenada («Z.O.»)?",
    "o": [
      "Una.",
      "Dos.",
      "Tres.",
      "Cuatro."
    ],
    "c": 2,
    "exp": "Normativa Urbanística General del Plan Municipal de Pamplona, art. 42: el suelo urbano consolidado por la urbanización comprende la «Z.» (Zona que se regula directamente por la Normativa Urbanística Particular), la «Z.O.» (Zona Ordenada, regulada por planeamiento pormenorizado aprobado en desarrollo del P.G.O.U. de 1984 que el Plan incorpora) y la «Z.O.R.» (Zona de Ordenación Remitida, para la que el Plan prevé una reforma interior mediante planeamiento pormenorizado y que, en tanto no se apruebe, «se regula como si de una “Z.” se tratase»); el suelo urbano no consolidado comprende la «Z.N.» (Zona de Nuevo Desarrollo) y la «Z.N.O.» (Zona de Nuevo Desarrollo Ordenado). De las cuatro de la lista, son suelo consolidado la «Z.», la «Z.O.» y la «Z.O.R.»: tres (c). Una (a) resulta de quedarse solo con la «Z.», la única regulada directamente por la Normativa Urbanística Particular; dos (b), de excluir la «Z.O.R.» por estar pendiente de planeamiento pormenorizado; y cuatro (d), de sumar la «Z.N.O.» porque, como la «Z.» y la «Z.O.», no necesita planeamiento pormenorizado."
  },
  {
    "id": "E53-F05",
    "tema": "E53",
    "variante_de": "E53-70",
    "q": "Según la Normativa Urbanística General del Plan Municipal de Pamplona (Texto Refundido aprobado por Acuerdo del Ayuntamiento de Pamplona de 18 de enero de 2008), ¿a qué ámbito espacial se refiere el uso característico?",
    "o": [
      "A la Zona, Sector o Área.",
      "A la Unidad Básica o a la parcela.",
      "Al Área de Reparto.",
      "A las edificaciones."
    ],
    "c": 2,
    "exp": "Normativa Urbanística General del Plan Municipal de Pamplona, art. 13: el Área de Reparto, cuya finalidad es la obtención del aprovechamiento tipo, «También constituye el ámbito al que se refiere el uso característico tal y como se refleja en los artículos 46 y 58 de esta normativa», que fijan el uso y la tipología característicos de cada Área de Reparto (ARZ en suelo urbano no consolidado y ARS en suelo urbanizable) (c). Las otras opciones son los ámbitos de los tipos de uso del art. 27.a): el uso global se asigna a la Zona, Sector o Área (a); el pormenorizado, a la Unidad Básica o a las parcelas (b; también arts. 10.5 y 11); y el detallado, a las edificaciones existentes y a las que se construyan (d). No hay que confundir el «Área» de suelo no urbanizable (art. 12) con el Área de Reparto (art. 13)."
  },
  {
    "id": "E53-F06",
    "tema": "E53",
    "variante_de": "E53-70",
    "q": "Conforme a lo establecido en el artículo 13 de la Normativa Urbanística General del Plan Municipal de Pamplona (Texto Refundido aprobado por Acuerdo del Ayuntamiento de Pamplona de 18 de enero de 2008), las Áreas de Reparto delimitadas en el plano general número 7 y en el plano particular número 2 constituyen también el ámbito al que se refiere:",
    "o": [
      "El uso global.",
      "El uso característico.",
      "El uso pormenorizado.",
      "El uso detallado."
    ],
    "c": 1,
    "exp": "Normativa Urbanística General del Plan Municipal de Pamplona, art. 13 (Áreas de Reparto): su finalidad consiste en la obtención del aprovechamiento tipo y «También constituye el ámbito al que se refiere el uso característico tal y como se refleja en los artículos 46 y 58 de esta normativa» (b). Además, el aprovechamiento tipo se expresa en metros cuadrados de techo construibles del uso característico por metro cuadrado de suelo (art. 33), y los coeficientes de uso se fijan respecto del característico de cada Área de Reparto (arts. 47 y 59), aunque el ámbito de cómputo del aprovechamiento es la parcela. Los demás usos tienen otros ámbitos (art. 27.a): el global, la Zona, el Sector o el Área (a); el pormenorizado, la Unidad Básica o las parcelas (c); y el detallado, las edificaciones (d)."
  },
  {
    "id": "E53-F07",
    "tema": "E53",
    "variante_de": "E53-49",
    "q": "Conforme al artículo 74 de la Normativa Urbanística General del Plan Municipal de Pamplona (Texto Refundido aprobado por Acuerdo del Ayuntamiento de Pamplona de 18 de enero de 2008), en suelo no urbanizable se permite una caseta para aperos por parcela, que ocupará como máximo y tendrá una altura exterior máxima de:",
    "o": [
      "10 m² y 2,50 metros.",
      "10 m² y 3 metros.",
      "15 m² y 2,50 metros.",
      "15 m² y 3 metros."
    ],
    "c": 1,
    "exp": "NUG del Plan Municipal, art. 74: «se permite una por parcela, ocupando un máximo de 10 m², con altura exterior máxima de 3 metros entre el suelo y la parte más alta del techado» (b). Los 15 m² de c) y d) son los de la caseta de aperos permitida por la ley foral (DFL 1/2017, art. 110); el Plan de Pamplona es más estricto. Los 2,50 metros de a) y c) no figuran en el artículo."
  },
  {
    "id": "E53-F08",
    "tema": "E53",
    "variante_de": "E53-49",
    "q": "Según el artículo 74 de la Normativa Urbanística General del Plan Municipal de Pamplona (Texto Refundido aprobado por Acuerdo del Ayuntamiento de Pamplona de 18 de enero de 2008), en suelo no urbanizable la posibilidad de construir un almacén agrícola estará vinculada a una explotación agraria que, dentro del mismo ámbito, tenga una superficie superior a:",
    "o": [
      "5.000 m².",
      "10.000 m².",
      "15.000 m².",
      "20.000 m²."
    ],
    "c": 1,
    "exp": "NUG del Plan Municipal, art. 74: «La posibilidad de construir almacenes estará vinculada a la existencia de una explotación agraria que, dentro del mismo ámbito, tenga una superficie superior a 10.000 m²» (b). El almacén puede ocupar el 3 % de la parcela, con un máximo de 400 m², y llegar a 6 m hasta la cumbrera. Las otras superficies no figuran en el artículo."
  },
  {
    "id": "E53-F09",
    "tema": "E53",
    "variante_de": "E53-64",
    "q": "Conforme al artículo 77.3 de la Normativa Urbanística General del Plan Municipal de Pamplona (Texto Refundido aprobado por Acuerdo del Ayuntamiento de Pamplona de 18 de enero de 2008), en el uso industrial las alturas de la edificación no sobrepasarán lo correspondiente a planta baja y una altura (B+1), con una dimensión máxima de:",
    "o": [
      "8 metros.",
      "10 metros.",
      "12 metros.",
      "20 metros."
    ],
    "c": 1,
    "exp": "NUG del Plan Municipal, art. 77.3: en el uso industrial, «planta baja y una altura (B+1), con una dimensión máxima de 10 metros» (b), con más altura solo para los elementos singulares del proceso productivo. Las otras cifras son de otros usos: 8 metros con B+1, las áreas de actividad económica (a) (art. 78); 12 metros con B+2, comercial y oficinas (c) (77.4 y 77.5); y 20 metros con B+5, residencial colectivo (d) (77.1)."
  },
  {
    "id": "E53-F10",
    "tema": "E53",
    "variante_de": "E53-64",
    "q": "De acuerdo con el artículo 79 de la Normativa Urbanística General del Plan Municipal de Pamplona (Texto Refundido aprobado por Acuerdo del Ayuntamiento de Pamplona de 18 de enero de 2008), la ocupación máxima de parcela en los equipamientos docentes será del:",
    "o": [
      "50 %.",
      "55 %.",
      "60 %.",
      "70 %."
    ],
    "c": 2,
    "exp": "NUG del Plan Municipal, art. 79: «La ocupación máxima de parcela en el caso de los equipamientos docentes será del 60%» (c). El 50 % (a) es el de los asistenciales con espacio libre privado; el 55 % (b), el de los deportivos sobre rasante; y el 70 % (d), el de los deportivos bajo rasante. Los polivalentes, culturales, sanitarios, administrativos y religiosos pueden ocupar toda la parcela."
  },
  {
    "id": "E53-F11",
    "tema": "E53",
    "variante_de": "E53-63",
    "q": "En las tablas de compatibilidad del artículo 28 de la Normativa Urbanística General del Plan Municipal de Pamplona (Texto Refundido aprobado por Acuerdo del Ayuntamiento de Pamplona de 18 de enero de 2008), el porcentaje máximo para la implantación de los usos tolerados, respecto de la superficie construida, es del:",
    "o": [
      "10 %.",
      "20 %.",
      "25 %.",
      "50 %."
    ],
    "c": 2,
    "exp": "NUG del Plan Municipal, art. 28, aplicación de la tabla, apartado 1: «El porcentaje máximo que se establece para la implantación de los usos tolerados es el de un 25% de la superficie construida» (c). El 50 % (d) es otra regla del mismo artículo: el máximo de vivienda y residencia en planta baja en las Zonas de Relevancia Comercial, medido en longitud de fachada (apartado 19). El 10 y el 20 % no figuran."
  },
  {
    "id": "E53-F12",
    "tema": "E53",
    "variante_de": "E53-63",
    "q": "Según el apartado 9 bis del artículo 28 de la Normativa Urbanística General del Plan Municipal de Pamplona (Texto Refundido aprobado por Acuerdo del Ayuntamiento de Pamplona de 18 de enero de 2008), en su redacción vigente, cuando la Residencia Eventual comparta acceso con las viviendas en un edificio de uso Residencial Colectivo, la suma de sus superficies construidas y las destinadas al alquiler de habitaciones con fines turísticos no podrá superar:",
    "o": [
      "200 m².",
      "250 m².",
      "300 m².",
      "400 m²."
    ],
    "c": 0,
    "exp": "NUG del Plan Municipal, art. 28, apartado 9 bis: la suma de esas superficies construidas «no podrá superar los 200 m2» (a), y en esas circunstancias solo puede haber un establecimiento de Residencia Eventual. Los 400 de la d) son la distancia, en metros, que deben guardar los locales de apuestas y de juego (apartado 21). 250 y 300 m² no figuran en el artículo."
  },
  {
    "id": "E53-F13",
    "tema": "E53",
    "variante_de": "E53-61",
    "q": "Según la Normativa Urbanística General del Plan Municipal de Pamplona (Texto Refundido aprobado por Acuerdo del Ayuntamiento de Pamplona de 18 de enero de 2008, con la modificación de 2013), la práctica de deportes organizados en suelo no urbanizable es una actividad:",
    "o": [
      "Autorizable en el suelo de alto valor para el cultivo y en el de mediano valor.",
      "Prohibida en el suelo de alto valor para el cultivo y en el de mediano valor.",
      "Autorizable en el suelo de alto valor para el cultivo y prohibida en el de mediano.",
      "Prohibida en el suelo de alto valor para el cultivo y autorizable en el de mediano."
    ],
    "c": 3,
    "exp": "NUG, arts. 66 y 67: en el suelo de alto valor para el cultivo se prohíben «la práctica de deportes organizados y las acampadas prolongadas»; en el de mediano valor, las dos son autorizables (d). Cuanto más valor tiene el suelo, más se prohíbe. Lo que sí es autorizable en el de alto valor son las acampadas de un día y las actividades comerciales ambulantes."
  },
  {
    "id": "E53-F14",
    "tema": "E53",
    "variante_de": "E53-55",
    "q": "Conforme a lo establecido en el artículo 65 de la Normativa Urbanística General del Plan Municipal de Pamplona, en el suelo forestal de especial protección está prohibida la siguiente actividad no constructiva:",
    "o": [
      "Las actividades científicas y divulgativas.",
      "El pastoreo.",
      "La apertura de pistas o caminos.",
      "Todas las respuestas anteriores son correctas."
    ],
    "c": 1,
    "exp": "NUG, art. 65.B: en el forestal de especial protección se prohíben, entre otras, la explotación minera, la roturación y la actividad agropecuaria, el pastoreo (b), el aprovechamiento maderero, las cortas a hecho y los deportes organizados y acampadas. Las actividades científicas y divulgativas (a) y la apertura de pistas o caminos (c) son autorizables, así que la d) es falsa. En el forestal natural (65.A) el pastoreo solo se prohíbe en zonas plantadas con menos de 10 años."
  },
  {
    "id": "E53-F15",
    "tema": "E53",
    "variante_de": "E53-41",
    "q": "Conforme a lo establecido en el artículo 28 de la Normativa Urbanística General del Plan Municipal de Pamplona, los locales destinados a establecimientos de apuestas deberán mantener una distancia mínima de 400 m respecto de:",
    "o": [
      "Los centros educativos y culturales.",
      "Los centros deportivos y recreativos.",
      "Otros locales de apuestas, bingos o casinos.",
      "Todas las respuestas anteriores son correctas."
    ],
    "c": 3,
    "exp": "NUG, art. 28.21 (modificación de 2021): 400 m «respecto de centros educativos, culturales, deportivos y recreativos» (a y b), y la distancia «se mantendrá también entre los propios locales de apuestas, juego con dinero, bingos y/o casinos» (c). Por eso d). Se aplica igual a la ampliación de los que ya existen y se mide por espacio de uso público, con la línea quebrada mínima entre fachadas."
  },
  {
    "id": "E53-F16",
    "tema": "E53",
    "variante_de": "E53-60",
    "q": "Conforme a lo establecido en el artículo 28 de la Normativa Urbanística General del Plan Municipal de Pamplona, en las Zonas Comerciales de Centralidad definidas en el plano 22, salvo en los lugares previstos en los planes especiales vigentes, no se permiten en planta baja los usos de:",
    "o": [
      "Vivienda, Residencia Comunitaria y Residencia Eventual.",
      "Vivienda, Residencia Comunitaria y Oficinas.",
      "Vivienda, Residencia Eventual y Garaje.",
      "Residencia Comunitaria, Residencia Eventual y Dotaciones."
    ],
    "c": 0,
    "exp": "NUG, art. 28.18: en las Zonas Comerciales de Centralidad «no se permiten en planta baja los siguientes usos: Vivienda, Residencia Comunitaria y Residencia Eventual» (a). Son los tres usos en los que se duerme; oficinas (b), garaje (c) y dotaciones (d) no están en ese apartado. En las Zonas de Relevancia Comercial (28.19) esos mismos tres sí se permiten, mientras no ocupen más del 50 % de los frentes de la unidad básica."
  },
  {
    "id": "E53-F17",
    "tema": "E53",
    "variante_de": "E53-74",
    "q": "Conforme a lo establecido en el artículo 31 de la Normativa Urbanística General del Plan Municipal de Pamplona, en las actuaciones distintas de los planeamientos que el Plan incorpora, una parcela con uso exclusivo «Comercial» u «Oficinas» ejecutará, salvo mayor exigencia, una plaza de aparcamiento por cada:",
    "o": [
      "50 m² construidos.",
      "75 m² construidos.",
      "100 m² construidos.",
      "200 m² construidos."
    ],
    "c": 1,
    "exp": "NUG, art. 31.B.3: «una plaza de aparcamiento por cada 75 m2 construidos» (b). Los 100 m² (c) son la cifra de los planeamientos que el Plan incorpora (31.A.3) y también la de los usos no residenciales en parcelas con vivienda; los 200 m² (d), la de las parcelas de uso exclusivo industrial (31.B.4). En vivienda, el mismo cambio: 1 plaza por vivienda en lo incorporado y 1,3 en el resto."
  },
  {
    "id": "E53-F18",
    "tema": "E53",
    "variante_de": "E53-39",
    "q": "Conforme a lo establecido en el artículo 31 de la Normativa Urbanística General del Plan Municipal de Pamplona, las plazas de aparcamiento legalmente existentes en las parcelas privadas del suelo urbano consolidado por la urbanización:",
    "o": [
      "No podrán eliminarse.",
      "Podrán eliminarse si el edificio pierde el uso residencial.",
      "No podrán sustituirse por otros usos.",
      "Las respuestas a) y c) son correctas."
    ],
    "c": 3,
    "exp": "NUG, art. 31.G: en esas parcelas «no podrán eliminarse plazas de aparcamiento legalmente existentes ni sustituirse por otros usos» (a y c; por eso d). El apartado no prevé la excepción de la b). También se aplica al suelo que esté en proceso de ser urbano consolidado por el desarrollo del planeamiento."
  },
  {
    "id": "E53-F19",
    "tema": "E53",
    "variante_de": "E53-29",
    "q": "Conforme a lo establecido en el artículo 6 de la Normativa Urbanística General del Plan Municipal de Pamplona, el Ayuntamiento deberá solicitar informe técnico sobre la conveniencia de la revisión del Plan, entre otros casos, cuando la población de derecho de Pamplona haya alcanzado los:",
    "o": [
      "200.000 habitantes.",
      "225.000 habitantes.",
      "250.000 habitantes.",
      "300.000 habitantes."
    ],
    "c": 0,
    "exp": "NUG, art. 6.a): «Que la población de Pamplona haya alcanzado los 200.000 habitantes “de derecho”» (a). Los otros dos casos van con el 75 %: licencia de edificación concedida al 75 % de las nuevas viviendas en suelo urbanizable, y ocupado el 75 % del suelo comercial y de actividad económica. Ojo: no obliga a revisar el Plan, obliga a pedir el informe y a adoptar después un acuerdo plenario."
  },
  {
    "id": "E53-F20",
    "tema": "E53",
    "variante_de": "E53-27",
    "q": "Conforme a lo establecido en el artículo 4 de la Normativa Urbanística General del Plan Municipal de Pamplona, con carácter general, la contradicción entre las determinaciones gráficas y escritas del Plan se resolverá en favor de:",
    "o": [
      "Las determinaciones escritas, por ser las que tienen valor normativo.",
      "Las determinaciones gráficas, por ser las de mayor detalle.",
      "La determinación más coherente con los objetivos y finalidades del Plan.",
      "La determinación más favorable para los propietarios del suelo."
    ],
    "c": 2,
    "exp": "NUG, art. 4: la contradicción «se resolverá en favor de aquella determinación que guarde mayor coherencia con los objetivos y finalidades de dicho Plan Municipal» (c). No manda el texto sobre el plano (a) ni al revés (b). La regla especial es para aprovechamientos, cesiones, beneficios y cargas: la interpretación más extensiva para las cesiones y cargas y la más restrictiva para los aprovechamientos privativos, lo contrario de la d)."
  },
];
