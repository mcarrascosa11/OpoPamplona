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
  {
    "id": "E7-F03",
    "tema": "E7",
    "variante_de": "E7-03",
    "q": "Según la tabla 2 del Documento de Apoyo DA DB-SUA/2 «Adecuación efectiva de las condiciones de accesibilidad en edificios existentes», en las rampas de los itinerarios accesibles se admite una anchura libre de paso, en tramos rectos y entre pasamanos, de, como mínimo:",
    "o": [
      "0,80 m.",
      "0,90 m.",
      "1,00 m.",
      "1,20 m."
    ],
    "c": 1,
    "exp": "DA DB-SUA/2, tabla 2 (SUA 1-4.3.2): «Se admite una anchura libre de paso de 0,90 m como mínimo en tramos rectos y entre pasamanos» (b). Las otras medidas son de la misma tabla, pero de otros elementos: 0,80 m (a) es lo mínimo en los estrechamientos puntuales del itinerario, que pueden bajar de 1 m (c) pero no de esa cifra, y 1,20 m (d) es la medida admitida para las mesetas intermedias de las rampas y para los espacios de giro."
  },
  {
    "id": "E7-F04",
    "tema": "E7",
    "variante_de": "E7-03",
    "q": "Señale la respuesta INCORRECTA sobre las tolerancias que admite la tabla 2 del Documento de Apoyo DA DB-SUA/2 «Adecuación efectiva de las condiciones de accesibilidad en edificios existentes»:",
    "o": [
      "El itinerario accesible puede comunicar con una entrada que no sea la principal.",
      "Los espacios para giro pueden tener al menos 1,20 m de diámetro, libre de obstáculos.",
      "Los estrechamientos puntuales pueden medir menos de 1 m, pero no menos de 0,70 m.",
      "Las mesetas intermedias de las rampas pueden medir al menos 1,20 m."
    ],
    "c": 2,
    "exp": "DA DB-SUA/2, tabla 2 (itinerario accesible): «se admite que los estrechamientos puntuales tengan una anchura menor de 1 m pero no inferior a 0,80 m». La c) baja ese mínimo a 0,70 m, así que es la INCORRECTA. Las demás son tolerancias de la tabla: entrada que no sea principal (SUA 9-1.1.1) (a), giro de al menos 1,20 m de diámetro libre de obstáculos (b) y mesetas intermedias de al menos 1,20 m (SUA 1-4.3.3) (d)."
  },
  {
    "id": "E7-F05",
    "tema": "E7",
    "variante_de": "R-ATNAV25-094",
    "q": "En un edificio existente, una rampa de 12 m de longitud forma parte de un itinerario accesible. Según la tabla 2 del Documento de Apoyo DA DB-SUA/2 «Adecuación efectiva de las condiciones de accesibilidad en edificios existentes», ¿cuál es la pendiente máxima que se admite en esa rampa?",
    "o": [
      "6 %.",
      "8 %.",
      "10 %.",
      "12 %."
    ],
    "c": 1,
    "exp": "DA DB-SUA/2, tabla 2 (SUA 1-4.3.1): se admiten rampas de hasta 3 m con el 12 %, de hasta 10 m con el 10 %, de hasta 15 m con el 8 % y sin límite de longitud con el 6 %. Con 12 m se pasa de los 10 m y no se llega a 15: 8 % (b). El 12 % (d) y el 10 % (c) son para rampas más cortas y el 6 % (a) solo obliga a partir de 15 m. Escalera para recordarla: 3-10-15 m → 12-10-8 %, y después 6 %."
  },
  {
    "id": "E7-F06",
    "tema": "E7",
    "variante_de": "E7-10",
    "q": "Según la tabla 2 del Documento de Apoyo DA DB-SUA/2 «Adecuación efectiva de las condiciones de accesibilidad en edificios existentes», ¿por debajo de qué número de alojamientos se admite que un establecimiento existente de uso Residencial Público no disponga de alojamientos accesibles para usuarios de silla de ruedas?",
    "o": [
      "5 alojamientos.",
      "10 alojamientos.",
      "50 alojamientos.",
      "100 alojamientos."
    ],
    "c": 1,
    "exp": "DA DB-SUA/2, tabla 2 (SUA 9-1.2.2): «Se admite que no dispongan de alojamientos accesibles para usuarios de silla de ruedas los establecimientos de uso Residencial Público existentes que tengan menos de 10 alojamientos» (b). Los 5 (a), 50 (c) y 100 (d) son los escalones que usa el DB-SUA para fijar cuántos alojamientos accesibles hacen falta, no esta tolerancia."
  },
  {
    "id": "E7-F07",
    "tema": "E7",
    "variante_de": "R-ATNAV25-093",
    "q": "Según la tabla 2 del Documento de Apoyo DA DB-SUA/2 «Adecuación efectiva de las condiciones de accesibilidad en edificios existentes», en las escaleras de uso público se admiten, sin medidas compensatorias, las variaciones existentes entre contrahuellas de un mismo tramo cuando no sean superiores a:",
    "o": [
      "± 1 cm.",
      "± 2 cm.",
      "± 3 cm.",
      "± 5 cm."
    ],
    "c": 0,
    "exp": "DA DB-SUA/2, tabla 2 (SUA 1-4.2.2): en uso público se admiten las variaciones existentes «siempre que éstas no sean superiores a ± 1 cm, o se dispongan medidas compensatorias que reduzcan el riesgo» (a). En uso privado se admiten las existentes sin esa condición. Los 5 cm (d) son de otra línea de la tabla: el desnivel que se admite en los accesos, salvado con una pendiente no mayor del 25 %."
  },
];
