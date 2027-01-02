// Variantes de fallos del tema E3: preguntas nuevas sobre el mismo artículo que la original
// indicada en variante_de. Ver la explicación en src/data/variantes.js.
export default [
  {
    "id": "E3-F01",
    "tema": "E3",
    "variante_de": "R-EST22-R10",
    "q": "Conforme a la tabla 5.1 de la Sección SI 3 del Documento Básico SI «Seguridad en caso de incendio» del Código Técnico de la Edificación, aprobado por el Real Decreto 314/2006, de 17 de marzo, en un edificio de uso Residencial Vivienda, ¿cuál es la altura de evacuación máxima con la que se admite una escalera protegida para evacuación descendente, sin que tenga que ser especialmente protegida?",
    "o": [
      "14 m.",
      "24 m.",
      "28 m.",
      "50 m."
    ],
    "c": 2,
    "exp": "DB-SI, SI 3, apartado 5, tabla 5.1, escaleras para evacuación descendente, uso Residencial Vivienda: la escalera no protegida se admite con h ≤ 14 m y la protegida con h ≤ 28 m; la especialmente protegida se admite en todo caso, de modo que es obligatoria por encima de 28 m (c). 14 m (a) es el límite de la escalera no protegida en ese uso. 24 m (b) es la altura de evacuación a partir de la cual el uso Residencial Vivienda exige columna seca, y 50 m (d) la que exige sistema de detección y de alarma de incendio (SI 4, tabla 1.1); ninguna de las dos es un límite de la tabla 5.1."
  },
  {
    "id": "E3-F02",
    "tema": "E3",
    "variante_de": "R-EST22-R10",
    "q": "De conformidad con la tabla 5.1 de la Sección SI 3 del Documento Básico SI «Seguridad en caso de incendio» del Código Técnico de la Edificación, aprobado por el Real Decreto 314/2006, de 17 de marzo, se proyectan dos edificios de uso Residencial Vivienda: el primero con una altura de evacuación descendente de 12 m y el segundo de 26 m. ¿Qué protección mínima deben tener sus escaleras de evacuación?",
    "o": [
      "No protegida en el primero y protegida en el segundo.",
      "Protegida en el primero y protegida en el segundo.",
      "No protegida en el primero y especialmente protegida en el segundo.",
      "Protegida en el primero y especialmente protegida en el segundo."
    ],
    "c": 0,
    "exp": "DB-SI, SI 3, apartado 5, tabla 5.1, escaleras para evacuación descendente, uso Residencial Vivienda: no protegida si h ≤ 14 m, protegida si h ≤ 28 m y especialmente protegida, que se admite en todo caso, por encima de 28 m. Con 12 m basta una escalera no protegida, y con 26 m, que supera 14 m sin pasar de 28 m, la escalera debe ser al menos protegida (a). La b) exige escalera protegida en el primer edificio, cuando 12 m no supera el límite de 14 m de la no protegida. La c) exige escalera especialmente protegida en el segundo, que solo es obligatoria por encima de 28 m. La d) comete los dos errores."
  },
  {
    "id": "E3-F03",
    "tema": "E3",
    "variante_de": "R-ATNAV20-067",
    "q": "Según la tabla 1.1 de la Sección SI 4 del Documento Básico SI «Seguridad en caso de incendio» del Código Técnico de la Edificación, aprobado por el Real Decreto 314/2006, de 17 de marzo, ¿para qué uso fija la tabla en 1.000 m² de superficie construida el umbral a partir del cual se exige sistema de detección de incendio?",
    "o": [
      "Administrativo.",
      "Comercial.",
      "Residencial Público.",
      "Pública concurrencia."
    ],
    "c": 3,
    "exp": "DB-SI, SI 4, tabla 1.1: en el uso Pública concurrencia se exige sistema de detección de incendio «Si la superficie construida excede de 1000 m²» (d). En Administrativo (a) el umbral de 1.000 m² es el del sistema de alarma; la detección se exige si la superficie construida excede de 2.000 m², con detectores en las zonas de riesgo alto, y en todo el edificio si excede de 5.000 m². En Comercial (b) también es de 1.000 m² el umbral del sistema de alarma, pero la detección se exige si la superficie construida excede de 2.000 m². En Residencial Público (c) el sistema de detección y de alarma de incendio se exige si la superficie construida excede de 500 m²."
  },
  {
    "id": "E3-F04",
    "tema": "E3",
    "variante_de": "R-ATNAV20-067",
    "q": "Conforme a la tabla 1.1 de la Sección SI 4 del Documento Básico SI «Seguridad en caso de incendio» del Código Técnico de la Edificación, aprobado por el Real Decreto 314/2006, de 17 de marzo, un establecimiento de uso Pública concurrencia tiene 800 m² de superficie construida y una ocupación de 600 personas. En cuanto al sistema de detección de incendio y al sistema de alarma, debe disponer de:",
    "o": [
      "Sistema de detección y sistema de alarma.",
      "Sistema de detección, pero no sistema de alarma.",
      "Sistema de alarma, pero no sistema de detección.",
      "Ni sistema de detección ni sistema de alarma."
    ],
    "c": 2,
    "exp": "DB-SI, SI 4, tabla 1.1, uso Pública concurrencia: el sistema de alarma se exige «Si la ocupación excede de 500 personas» (y debe ser apto para emitir mensajes por megafonía), y el sistema de detección de incendio, «Si la superficie construida excede de 1000 m²». Con 600 personas hace falta sistema de alarma y con 800 m² no hace falta sistema de detección (c). La a) y la b) exigen la detección como si el umbral fuera de 500 m², que en este uso es el de las bocas de incendio equipadas. La b) y la d) prescinden de la alarma, que en Pública concurrencia depende de la ocupación y no de la superficie."
  },
  {
    "id": "E3-F05",
    "tema": "E3",
    "variante_de": "R-ATUPNA25-011",
    "q": "Conforme al apartado 4.1 de la Sección SI 3 del Documento Básico SI «Seguridad en caso de incendio» del Código Técnico de la Edificación, cuando deban existir varias escaleras y estas sean no protegidas y no compartimentadas, para calcular su capacidad de evacuación:",
    "o": [
      "Debe considerarse inutilizada en su totalidad alguna de ellas.",
      "Debe considerarse inutilizada la mitad de la anchura de cada una.",
      "Deben considerarse inutilizadas todas menos la más ancha.",
      "No es preciso suponer inutilizada en su totalidad ninguna de ellas."
    ],
    "c": 0,
    "exp": "CTE DB-SI, SI 3, apartado 4.1.2: cuando las escaleras son no protegidas y no compartimentadas, «debe considerarse inutilizada en su totalidad alguna de ellas, bajo la hipótesis más desfavorable» (a). La d) es la regla de las otras: con escaleras protegidas, especialmente protegidas o compartimentadas como los sectores de incendio, no es preciso suponer inutilizada ninguna en su totalidad. Las b) y c) no están en el DB."
  },
  {
    "id": "E3-F06",
    "tema": "E3",
    "variante_de": "R-ATUPNA25-013",
    "q": "Según la tabla 4.1 de la Sección SI 3 del Documento Básico SI «Seguridad en caso de incendio» del Código Técnico de la Edificación, ¿qué anchura mínima resulta del cálculo para una escalera no protegida prevista para la evacuación descendente de 240 personas?",
    "o": [
      "1,00 m.",
      "1,20 m.",
      "1,50 m.",
      "1,60 m."
    ],
    "c": 2,
    "exp": "CTE DB-SI, SI 3, tabla 4.1: escalera no protegida para evacuación descendente, A ≥ P / 160; 240 / 160 = 1,50 m (c). Los 1,20 m (b) salen de dividir entre 200, que es la fórmula de puertas, pasos, pasillos y rampas. 1,00 m (a) es el mínimo general de los pasillos y 1,60 m (d) no sale de ninguna fórmula. Regla: se baja más despacio que se anda, 160 en escaleras y 200 en llano."
  },
];
