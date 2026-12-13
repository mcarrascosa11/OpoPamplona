// Variantes de fallos del tema E6: preguntas nuevas sobre el mismo artículo que la original
// indicada en variante_de. Ver la explicación en src/data/variantes.js.
export default [
  {
    "id": "E6-F01",
    "tema": "E6",
    "variante_de": "R-EST22-080",
    "q": "Conforme al apartado 1 de la Sección SUA 1 del Documento Básico DB-SUA del Código Técnico de la Edificación, aprobado por el Real Decreto 314/2006, de 17 de marzo, un edificio tiene viviendas en las plantas altas, un local de oficinas en la planta baja y un garaje en el sótano. ¿Qué suelos deben tener una clase de resbaladicidad adecuada conforme a la tabla 1.2?",
    "o": [
      "Los del portal y la escalera comunes, de uso Residencial Vivienda.",
      "Los de las plazas y la rampa del sótano, de uso Aparcamiento.",
      "Los de las oficinas de la planta baja, de uso Administrativo.",
      "Ninguna de las respuestas anteriores es correcta."
    ],
    "c": 2,
    "exp": "DB-SUA, Sección SUA 1, apartado 1.1: «Con el fin de limitar el riesgo de resbalamiento, los suelos de los edificios o zonas de uso Residencial Público, Sanitario, Docente, Comercial, Administrativo y Pública Concurrencia, excluidas las zonas de ocupación nula definidas en el anejo SI A del DB SI, tendrán una clase adecuada conforme al punto 3 de este apartado», que es el de la tabla 1.2. De los tres usos del edificio, solo el Administrativo está en esa lista, así que los suelos de las oficinas deben tener la clase de la tabla (c) y la d) es falsa. El uso Residencial Vivienda no figura en la lista, de modo que el portal y la escalera comunes de las viviendas no tienen clase exigible (a), aunque sean zonas comunes. El uso Aparcamiento tampoco figura (b): la Sección SUA 7 regula su espacio de acceso y espera, los recorridos peatonales y la señalización, pero no exige clase de resbaladicidad."
  },
  {
    "id": "E6-F02",
    "tema": "E6",
    "variante_de": "R-VAL24E-091",
    "q": "Según la definición de «Ascensor accesible» del anejo A del Documento Básico SUA «Seguridad de utilización y accesibilidad» del Código Técnico de la Edificación, aprobado por el Real Decreto 314/2006, de 17 de marzo, ¿en cuál de los siguientes edificios la cabina de un ascensor accesible con una sola puerta debe medir, como mínimo, 1,10 × 1,40 m? En cada caso se indica la superficie útil en plantas distintas a las de acceso.",
    "o": [
      "Residencial Vivienda con viviendas accesibles para usuarios de silla de ruedas, con 900 m².",
      "Residencial Vivienda sin viviendas accesibles para usuarios de silla de ruedas, con 1.300 m².",
      "Residencial Público con alojamientos accesibles en las plantas altas, con 900 m².",
      "Pública Concurrencia con plazas reservadas para usuarios de silla de ruedas, con 1.000 m²."
    ],
    "c": 0,
    "exp": "DB-SUA, anejo A, «Ascensor accesible», tabla de dimensiones mínimas de la cabina: con una puerta o con dos puertas enfrentadas, en los edificios de uso Residencial Vivienda es de 1,00 × 1,25 m sin viviendas accesibles para usuarios de silla de ruedas y de 1,10 × 1,40 m con ellas, sin que cuente la superficie; en los demás edificios depende solo de la superficie útil en plantas distintas a las de acceso: 1,00 × 1,25 m con ≤ 1.000 m² y 1,10 × 1,40 m con > 1.000 m²; con dos puertas en ángulo es de 1,40 × 1,40 m en todos los casos. La a) es la correcta: el edificio de viviendas tiene viviendas accesibles para usuarios de silla de ruedas, así que exige 1,10 × 1,40 m aunque solo tenga 900 m². La b) es Residencial Vivienda sin viviendas accesibles para usuarios de silla de ruedas: basta 1,00 × 1,25 m aunque tenga 1.300 m², porque en ese uso la superficie no cuenta. La c) y la d) son «otros edificios», en los que la tabla no atiende a los alojamientos accesibles ni a las plazas reservadas, sino a la superficie: con 900 m² (c) y con 1.000 m² (d), que la tabla incluye en el tramo «≤ 1.000 m²», basta 1,00 × 1,25 m."
  },
];
