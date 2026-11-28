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
];
