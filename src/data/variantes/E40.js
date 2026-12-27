// Variantes de fallos del tema E40: preguntas nuevas sobre el mismo artículo que la original
// indicada en variante_de. Ver la explicación en src/data/variantes.js.
export default [
  {
    "id": "E40-F01",
    "tema": "E40",
    "variante_de": "E40-V2-05",
    "q": "Según el artículo 9 ter.1.f) del Real Decreto 849/1986, de 11 de abril, por el que se aprueba el Reglamento del Dominio Público Hidráulico, que desarrolla los títulos Preliminar, I, IV, V, VI y VII de la Ley 29/1985, de 2 de agosto, de Aguas, se proyecta en la zona de flujo preferente, en suelo que a 30 de diciembre de 2016 se encontraba en la situación básica de suelo urbanizado, una edificación residencial con sótano. Se garantiza la estanqueidad del recinto en los términos exigidos y se han realizado los estudios específicos para evitar el colapso; los respiraderos y las vías de evacuación del sótano quedan por encima de la cota de la avenida de 100 años de período de retorno, pero no de la de 500 años. Se cumplen los demás requisitos del artículo 9 ter.1. En cuanto al sótano:",
    "o": [
      "Cumple el precepto, porque los respiraderos superan la cota de la avenida que sirve para delimitar la zona de flujo preferente.",
      "No cumple el precepto, porque los respiraderos y las vías de evacuación deben superar la cota de la avenida de 500 años.",
      "Cumple el precepto, porque la cota de la avenida de 500 años se exige a los nuevos usos residenciales, no al sótano.",
      "No cumple el precepto, porque la edificación debe ubicarse, además, fuera de la zona de policía."
    ],
    "c": 1,
    "exp": "RDPH, art. 9 ter.1.f): las edificaciones residenciales «Podrán disponer de garajes subterráneos y sótanos, siempre que se garantice la estanqueidad del recinto para la avenida de 500 años de período de retorno, y que se realicen estudios específicos para evitar el colapso de las edificaciones, todo ello teniendo en cuenta la carga sólida transportada y que además dispongan de respiraderos y vías de evacuación por encima de la cota de dicha avenida». «Dicha avenida» es la de 500 años, así que el sótano no cumple (b). La a) es falsa: la avenida de 100 años es la que sirve para delimitar la zona de flujo preferente (art. 9.2), no la que fija la cota de los respiraderos. La c) es falsa: la avenida de 500 años se exige a los nuevos usos residenciales (primera frase del art. 9 ter.1.f), pero también a la estanqueidad del sótano y a sus respiraderos y vías de evacuación. La d) es falsa: estar «ubicados fuera de la zona de policía» es un requisito del régimen especial de los municipios con al menos un tercio de su superficie en la zona de flujo preferente (art. 9 quáter.1.a), no del art. 9 ter."
  },
  {
    "id": "E40-F02",
    "tema": "E40",
    "variante_de": "E40-V2-10",
    "q": "Según el artículo 245.1 del Real Decreto 849/1986, de 11 de abril, por el que se aprueba el Reglamento del Dominio Público Hidráulico, que desarrolla los títulos Preliminar, I, IV, V, VI y VII de la Ley 29/1985, de 2 de agosto, de Aguas, una empresa vierte sus aguas residuales a un río a través de una red de colectores de recogida de aguas pluviales, y otra descarga las suyas en el acuífero mediante un pozo de inyección, sin percolación a través del suelo ni del subsuelo. ¿Cómo se califican estos vertidos?",
    "o": [
      "El primero, directo, y el segundo, indirecto.",
      "El primero y el segundo, directos.",
      "El primero, indirecto, y el segundo, directo.",
      "El primero y el segundo, indirectos."
    ],
    "c": 2,
    "exp": "RDPH, art. 245.1. «Son vertidos indirectos tanto los realizados en aguas superficiales a través de azarbes, redes de colectores de recogida de aguas residuales o de aguas pluviales o por cualquier otro medio de desagüe [...] así como los realizados en aguas subterráneas mediante filtración a través del suelo o del subsuelo»: el primero, que llega al río por una red de colectores de pluviales, es indirecto. «Son vertidos directos los que se produzcan como consecuencia de la emisión directa de contaminantes a las aguas continentales [...] así como la descarga de contaminantes en el agua subterránea mediante inyección sin percolación a través del suelo o del subsuelo»: el segundo es directo. Por eso la c) es la correcta. En las aguas subterráneas lo que separa ambos supuestos es la percolación: filtración a través del suelo (indirecto) frente a inyección sin percolación (directo); en las superficiales, el paso por un medio de desagüe hace indirecto el vertido."
  },
  {
    "id": "E40-F03",
    "tema": "E40",
    "variante_de": "E40-V2-03",
    "q": "Conforme al artículo 9.2 del Real Decreto 849/1986, de 11 de abril, por el que se aprueba el Reglamento del Dominio Público Hidráulico, que desarrolla los títulos Preliminar, I, IV, V, VI y VII de la Ley 29/1985, de 2 de agosto, de Aguas, para delimitar la zona de flujo preferente se calculan, con la avenida de 100 años de periodo de retorno, el calado y la velocidad en cuatro puntos de la llanura de inundación. ¿En cuál de ellos NO se considera que puedan producirse graves daños sobre las personas y los bienes?",
    "o": [
      "Calado de 0,40 m y velocidad de 1,10 m/s.",
      "Calado de 0,65 m y velocidad de 0,75 m/s.",
      "Calado de 0,90 m y velocidad de 0,60 m/s.",
      "Calado de 1,10 m y velocidad de 0,20 m/s."
    ],
    "c": 1,
    "exp": "RDPH (Real Decreto 849/1986), art. 9.2: «se considerará que pueden producirse graves daños sobre las personas y los bienes cuando las condiciones hidráulicas durante la avenida satisfagan uno o más de los siguientes criterios: a) Que el calado sea superior a 1 m. b) Que la velocidad sea superior a 1 m/s. c) Que el producto de ambas variables sea superior a 0,5 m2/s». Basta con cumplir uno. En el punto de la b) ni el calado (0,65 m) supera 1 m ni la velocidad (0,75 m/s) supera 1 m/s, y su producto, 0,4875 m²/s, no supera 0,5 m²/s: no cumple ningún criterio, y por eso es la respuesta. En la a) la velocidad de 1,10 m/s supera 1 m/s, aunque el producto sea solo de 0,44 m²/s. En la c) ni el calado ni la velocidad superan 1, pero el producto, 0,54 m²/s, supera 0,5 m²/s. En la d) el calado de 1,10 m supera 1 m, aunque el producto sea solo de 0,22 m²/s. La zona donde pueden producirse graves daños, unida a la vía de intenso desagüe, forma la zona de flujo preferente; los 0,3 m del mismo artículo no son un umbral de daños, sino la sobreelevación máxima que define la vía de intenso desagüe."
  },
  {
    "id": "E40-F04",
    "tema": "E40",
    "variante_de": "E40-V2-04",
    "q": "Conforme al artículo 9 bis.3 del Real Decreto 849/1986, de 11 de abril, por el que se aprueba el Reglamento del Dominio Público Hidráulico, el promotor de una actuación en la zona de flujo preferente en suelo rural expresará que conoce y asume el riesgo de inundación existente y las medidas de protección civil aplicables, mediante:",
    "o": [
      "Una comunicación previa presentada ante el Ayuntamiento.",
      "Una declaración responsable presentada ante la administración hidráulica.",
      "Un certificado técnico presentado ante el Ayuntamiento.",
      "Un compromiso notarial presentado ante la administración hidráulica."
    ],
    "c": 1,
    "exp": "RD 849/1986 (RDPH), art. 9 bis.3: «Toda actuación en la zona de flujo preferente deberá contar con una declaración responsable sobre el riesgo de inundación existente, presentada ante la administración hidráulica competente», en la que el promotor exprese «que conoce y asume el riesgo existente y las medidas de protección civil aplicables al caso», y se comprometa a trasladar esa información a los posibles afectados (b). No es una comunicación previa ni un trámite ante el Ayuntamiento (a y c), ni la ley pide un compromiso ante notario (d). La declaración es independiente de las autorizaciones que hagan falta."
  },
  {
    "id": "E40-F05",
    "tema": "E40",
    "variante_de": "E40-V2-04",
    "q": "Conforme al artículo 9 bis.1.e) del Real Decreto 849/1986, de 11 de abril, por el que se aprueba el Reglamento del Dominio Público Hidráulico, en la zona de flujo preferente, en suelos que el 30 de diciembre de 2016 estaban en la situación básica de suelo rural, la instalación de nuevos cerramientos y vallados:",
    "o": [
      "Se prohíbe en todo caso.",
      "Se prohíbe cuando superen los 2 metros de altura.",
      "Se prohíbe cuando estén en la zona de servidumbre.",
      "Se prohíbe cuando no sean permeables."
    ],
    "c": 3,
    "exp": "RD 849/1986 (RDPH), art. 9 bis.1.e): no se permiten nuevos «Invernaderos, cerramientos y vallados que no sean permeables, tales como los cierres de muro de fábrica estancos de cualquier clase» (d). Lo que mira la norma es que dejen pasar el agua, así que no se prohíben todos (a), ni depende de la altura (b) o de la zona del cauce en que estén (c)."
  },
];
