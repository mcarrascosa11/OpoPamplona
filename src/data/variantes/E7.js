// Variantes de fallos del tema E7: preguntas nuevas sobre el mismo artículo que la original
// indicada en variante_de. Ver la explicación en src/data/variantes.js.
export default [
  {
    "id": "E7-F01",
    "tema": "E7",
    "variante_de": "E7-15",
    "q": "Conforme al apartado C.1 del anejo C del Documento de Apoyo DA DB-SUA/2, Adecuación efectiva de las condiciones de accesibilidad en edificios existentes, del Código Técnico de la Edificación, en los locales de reducidas dimensiones pueden plantearse, entre otras, soluciones basadas en el uso compartido de los aseos. ¿Cuál de los siguientes locales, definidos por su superficie de uso público y su ocupación de público, puede considerarse de reducidas dimensiones?",
    "o": [
      "105 m² y 30 personas.",
      "130 m² y 40 personas.",
      "95 m² y 45 personas.",
      "60 m² y 70 personas."
    ],
    "c": 2,
    "exp": "DA DB-SUA/2, anejo C, apartado C.1: «cabe considerar como locales de reducidas dimensiones aquellos cuya superficie de uso público no excede de 100 m2 y cuya ocupación de público no excede de 50 personas». Hacen falta las dos condiciones a la vez, y solo el local de 95 m² y 45 personas las cumple (c). Los de 105 m² (a) y 130 m² (b) superan los 100 m² de superficie de uso público, aunque su ocupación quede por debajo de 50 personas. El de 60 m² (d) cumple la superficie, pero su ocupación de público, 70 personas, supera las 50. No hay que confundir este criterio con el de los aseos de uso exclusivo de los trabajadores, que pueden no ser accesibles si la superficie útil de la zona de uso privado de uso exclusivo de los trabajadores no excede de 100 m² y el número de trabajadores no excede de 10."
  },
  {
    "id": "E7-F02",
    "tema": "E7",
    "variante_de": "E7-08",
    "q": "Conforme a la tabla B.1 del anejo B del Documento de Apoyo DA DB-SUA/2, Adecuación efectiva de las condiciones de accesibilidad en edificios existentes, del Código Técnico de la Edificación, al incorporar ascensores en edificios existentes se estudian las siguientes cabinas, con sus dimensiones expresadas como anchura × profundidad. ¿Cuál de ellas NO alcanza las dimensiones mínimas para que el ascensor pueda ser utilizado por usuarios de silla de ruedas?",
    "o": [
      "Cabina de dos puertas enfrentadas, de 100 × 115 cm.",
      "Cabina de dos puertas enfrentadas, de 90 × 125 cm.",
      "Cabina de una sola puerta, de 95 × 130 cm.",
      "Cabina de dos puertas adyacentes, de 125 × 130 cm."
    ],
    "c": 0,
    "exp": "DA DB-SUA/2, anejo B, tabla B.1 «Dimensiones de las cabinas de los ascensores»: con una puerta o dos enfrentadas, «90 x 120 cm (anchura x profundidad)»; con puertas adyacentes, «125 x 125 cm o bien 120 x 140 cm». La cabina de dos puertas enfrentadas de 100 × 115 cm tiene anchura de sobra, pero su profundidad, 115 cm, no llega a los 120 cm mínimos; por eso es la respuesta (a), aunque su anchura supere los 90 cm. La b), también con dos puertas enfrentadas, tiene justo la anchura mínima de 90 cm y una profundidad de 125 cm, mayor que la exigida. La c), con una sola puerta, tiene 95 cm de anchura y 130 cm de profundidad, por encima de los dos mínimos. La d), con puertas adyacentes, supera la medida de 125 × 125 cm (la otra admitida para ese caso es 120 × 140 cm). Cuando no sea posible instalar ascensores de estas dimensiones, «pueden diseñarse otros que no serían utilizables por usuarios de silla de ruedas pero sí por otras personas con movilidad reducida»."
  },
];
