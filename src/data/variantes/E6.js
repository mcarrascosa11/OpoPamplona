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
];
