// Repaso de 15 minutos del tema E3: las reglas que Marcos más falla y las que más caen en exámenes reales.
// Ver la explicación en src/data/repasos.js.
export default {
  tema: "E3",
  actualizado: "2026-12-28",
  reglas: [
    { "titulo": "Escaleras para bajar en vivienda, oficinas y docente: según la altura", "art": "SI 3, tabla 5.1", "regla": "Evacuación descendente en Residencial Vivienda, Administrativo y Docente: NO PROTEGIDA si h ≤ 14 m; PROTEGIDA si h ≤ 28 m; por encima de 28 m, ESPECIALMENTE PROTEGIDA.", "trampa": "Entre 14 y 28 m el mínimo es la PROTEGIDA. La especialmente protegida se admite siempre, pero solo es obligatoria por encima de 28 m." },
    { "titulo": "Escaleras para bajar en comercial, pública concurrencia y hospitalario: según la altura", "art": "SI 3, tabla 5.1", "regla": "Comercial, Pública concurrencia y Hospitalario (zonas sin hospitalización): no protegida si h ≤ 10 m; protegida si h ≤ 20 m. En hospitalización o tratamiento intensivo: no protegida nunca; protegida si h ≤ 14 m.", "trampa": "Te aplican los 14/28 m de Vivienda a usos con público: en Comercial y Pública concurrencia los límites bajan a 10/20 m." },
    { "titulo": "Escaleras de aparcamientos y escaleras para evacuar hacia arriba", "art": "SI 3, tabla 5.1", "regla": "APARCAMIENTO: escalera ESPECIALMENTE PROTEGIDA siempre, ascendente o descendente. Ascendente en otros usos: no protegida hasta 2,80 m; entre 2,80 y 6,00 m solo si sirve a ≤ 100 personas; protegida, en todo caso.", "trampa": "«Especialmente protegida si sube más de dos plantas» es falso: en aparcamiento no hay umbral. La protección de escaleras es la tabla 5.1, no la 3.1." },
    { "titulo": "Detección, alarma y BIE en pública concurrencia: desde cuándo se exigen", "art": "SI 4, tabla 1.1", "regla": "PÚBLICA CONCURRENCIA: detección si la superficie construida excede de 1.000 m²; alarma si la OCUPACIÓN excede de 500 personas, apta para megafonía; BIE si la superficie excede de 500 m².", "trampa": "500 m² es el umbral de las BIE, no de la detección. Con 800 m² y 600 personas: alarma sí, detección no." },
    { "titulo": "Detección o alarma según el uso: superficies que se confunden", "art": "SI 4, tabla 1.1", "regla": "La detección con más de 1.000 m² es exclusiva de PÚBLICA CONCURRENCIA. En Comercial, Administrativo y Docente, más de 1.000 m² es la ALARMA y la detección pide más de 2.000 m².", "trampa": "Residencial Público: detección y alarma con más de 500 m². Hospitalario: en todo caso. Docente y Administrativo: BIE con más de 2.000 m², no 1.000 m²." },
    { "titulo": "Instalaciones que se exigen a partir de cierta altura de evacuación", "art": "SI 4, tabla 1.1", "regla": "Columna seca si h > 24 m; ascensor de emergencia si h > 28 m; detección y alarma en Residencial Vivienda si h > 50 m; extinción automática si h > 80 m.", "trampa": "24 m y 50 m no son límites de la tabla 5.1. En Hospitalario, columna seca y ascensor de emergencia (hospitalización) bajan a 15 m." },
    { "titulo": "Cambio de uso de parte de un edificio: a qué se aplica el DB-SI", "art": "Introducción II y III (criterios 3, 4 y 8)", "regla": "Cambio de uso de parte de un edificio: el DB se aplica a esa parte y a los medios de evacuación que la sirvan hasta el espacio exterior seguro, ESTÉN O NO situados en ella. Excepción: al transformar en vivienda zonas de un edificio existente de Residencial Vivienda, no se aplica a los elementos comunes de evacuación.", "trampa": "Asimilaciones: residencia geriátrica → HOSPITALARIO; sanitario ambulatorio (consultorio) → ADMINISTRATIVO. Los industriales sujetos al RSCIEI quedan fuera del DB." },
    { "titulo": "Tamaño máximo de un sector de incendio según el uso", "art": "SI 1, apdo. 1.1 y tabla 1.1", "regla": "Sector de incendio máximo: 2.500 m² en Residencial Vivienda, Administrativo, Residencial Público, Comercial y Pública concurrencia; Docente de varias plantas, 4.000 m². Con extinción automática, esas superficies se DUPLICAN.", "trampa": "Con extinción automática los sectores se duplican, pero los recorridos de evacuación solo crecen un 25 %. Hospitalización: sectores de 1.500 m²." },
    { "titulo": "Zonas de otro uso dentro del edificio que deben ser sector aparte", "art": "SI 1, tabla 1.1", "regla": "Zona de uso subsidiario con sector propio: Residencial Vivienda siempre; alojamiento, Administrativo, Comercial o Docente > 500 m²; Pública concurrencia > 500 personas; Aparcamiento > 100 m².", "trampa": "En edificio de viviendas, un establecimiento Administrativo, Docente o Residencial Público de hasta 500 m² no necesita sector propio (450 m² de oficinas: no)." },
    { "titulo": "Locales que son de riesgo especial sea cual sea su tamaño", "art": "SI 1, tabla 2.1", "regla": "Riesgo especial BAJO EN TODO CASO: CONTADORES DE ELECTRICIDAD y cuadros generales, maquinaria de ASCENSORES, GRUPO ELECTRÓGENO, salas de máquinas de CLIMATIZACIÓN y GARAJE ≤ 100 m² o integrado en vivienda unifamiliar.", "trampa": "Garaje de 150 m² en unifamiliar: riesgo bajo, no uso Aparcamiento. Cocina ≤ 20 kW: no es riesgo especial. Lavandería de 200 m²: riesgo medio." },
    { "titulo": "Una o varias salidas de planta: ocupación y recorrido máximos", "art": "SI 3, tabla 3.1", "regla": "Una sola salida de planta: ocupación ≤ 100 personas y recorrido ≤ 25 m (35 m en Aparcamiento). Con más de una salida: recorrido ≤ 50 m. Con extinción automática, recorridos +25 %.", "trampa": "Hospitalización: 15 m hasta un punto con dos recorridos alternativos. Edificio de viviendas: dos salidas en la planta de salida si el edificio supera 500 personas." },
    { "titulo": "Densidad de ocupación según el uso (m² por persona)", "art": "SI 3, tabla 2.1", "regla": "Densidad de ocupación (m²/persona): plantas de vivienda 20; oficinas 10; espectadores de pie 0,25; sentados sin asiento definido y discotecas 0,5; público de pie en bares 1; archivos y almacenes 40.", "trampa": "Para espectadores de pie te ofrecen 0,5 o 1: son 0,25. En plantas de vivienda, 20, no los 10 de oficinas." },
    { "titulo": "Anchura mínima de puertas y pasillos de evacuación", "art": "SI 3, tabla 4.1", "regla": "PUERTAS: A ≥ P/200 ≥ 0,80 m, con hojas de 0,60 a 1,23 m. PASILLOS: A ≥ P/200 ≥ 1,00 m. Hospitalario: puertas ≥ 1,05 m y pasillos ≥ 2,20 m.", "trampa": "0,60 m es la hoja mínima, no la puerta. La altura de evacuación ascendente (h) entra en la escalera no protegida ascendente: A ≥ P/(160 − 10h)." },
    { "titulo": "Qué es una escalera protegida y qué una especialmente protegida", "art": "Anejo SI A", "regla": "Escalera PROTEGIDA: recinto EI 120 con máximo DOS accesos por planta, por puertas EI2 60-C5. ESPECIALMENTE PROTEGIDA: además, vestíbulo de independencia en cada acceso. La ABIERTA AL EXTERIOR cuenta como especialmente protegida.", "trampa": "La abierta al exterior es especialmente protegida sin vestíbulos, en cualquier caso. Sector bajo rasante: recorridos que suben 1,5 m o más." },
    { "titulo": "Resistencia y reacción al fuego de medianerías, cubierta y fachada", "art": "SI 2, apdos. 1.1, 1.4 y 2.1", "regla": "Medianerías EI 120. Cubierta: REI 60 en franja de 0,50 m junto al colindante. Sistemas de fachada (> 10 % de superficie): D-s3,d0 hasta 10 m, C-s3,d0 hasta 18 m, B-s3,d0 por encima.", "trampa": "La franja de 1,00 m REI 60 va sobre los compartimentadores de sector o de riesgo especial alto, no junto al edificio colindante." },
  ],
  tablas: [
    { "titulo": "SI 3, tabla 5.1: protección de escaleras", "columnas": ["Uso", "No protegida", "Protegida", "Esp. protegida"], "filas": [
      ["Residencial Vivienda, Administrativo, Docente (desc.)", "h ≤ 14 m", "h ≤ 28 m", "En todo caso"],
      ["Residencial Público (desc.)", "Baja más una", "h ≤ 28 m", "En todo caso"],
      ["Comercial, Pública concurrencia, Hospitalario otras zonas (desc.)", "h ≤ 10 m", "h ≤ 20 m", "En todo caso"],
      ["Hospitalización o intensivo (desc.)", "No se admite", "h ≤ 14 m", "En todo caso"],
      ["Aparcamiento (desc. y asc.)", "No se admite", "No se admite", "Siempre"],
      ["Otros usos, ascendente", "h ≤ 2,80 m; hasta 6,00 m si P ≤ 100", "En todo caso", "En todo caso"],
    ] },
    { "titulo": "SI 4, tabla 1.1: BIE, alarma y detección", "columnas": ["Uso", "BIE", "Alarma", "Detección"], "filas": [
      ["Residencial Vivienda", "—", "h > 50 m", "h > 50 m"],
      ["Administrativo y Docente", "> 2.000 m²", "> 1.000 m²", "> 2.000 m² (riesgo alto); > 5.000 m² en todo el edificio"],
      ["Comercial", "> 500 m²", "> 1.000 m²", "> 2.000 m²"],
      ["Pública concurrencia", "> 500 m²", "> 500 PERSONAS", "> 1.000 m²"],
      ["Residencial Público", "> 1.000 m² o > 50 alojados", "> 500 m²", "> 500 m²"],
      ["Hospitalario", "En todo caso", "En todo caso", "En todo caso"],
      ["Aparcamiento", "> 500 m² (no robotizado)", "— (robotizado: pulsadores en todo caso)", "> 500 m² (convencional)"],
    ] },
    { "titulo": "Zonas de riesgo especial (SI 1, tabla 2.2; SI 6, tabla 3.2)", "columnas": ["Condición", "Bajo", "Medio", "Alto"], "filas": [
      ["Estructura", "R 90", "R 120", "R 180"],
      ["Paredes y techos", "EI 90", "EI 120", "EI 180"],
      ["Vestíbulo de independencia", "No", "Sí", "Sí"],
      ["Puertas", "EI2 45-C5", "2 × EI2 30-C5", "2 × EI2 45-C5"],
      ["Recorrido hasta salida del local", "≤ 25 m", "≤ 25 m", "≤ 25 m"],
    ] },
  ],
};
