// Repaso de 15 minutos del tema E19: las reglas que Marcos más falla y las que más caen en exámenes reales.
// Ver la explicación en src/data/repasos.js.
export default {
  tema: "E19",
  actualizado: "2026-12-28",
  reglas: [
    { "titulo": "Rampas de garaje: anchura, pendiente y radio", "art": "Art. 8.2.3", "regla": "Rampa recta: 3 m de anchura y pendiente máxima del 20 %. Tramo curvo de radio < 20 m: 3,5 m y 15 %, medidos en el eje. Radio mínimo en el eje: 6 m.", "trampa": "Te darán 12, 16 o 18 %. Los 20 m no son el radio mínimo: son el umbral del tramo curvo. Un 16 % no vale en curva de radio < 20 m." },
    { "titulo": "Tendederos de vivienda nueva: medidas", "art": "Art. 17", "regla": "TENDEDERO: 6 m de cuerda en tramos ≥ 1 m separados 20 cm y 150 cm libres debajo. Cerrado: 2,4 m² y hueco practicable al exterior de 1,20 m². Patio tendedero, solo en rehabilitación: 2 × 2 m.", "trampa": "El hueco del tendedero cerrado es 1,20 m², no 2 m² (ventilación en la coronación del patio tendedero) ni 1 m² (escalera)." },
    { "titulo": "Espacio previo a la rampa de salida del garaje: medidas", "art": "Art. 8.2.1", "regla": "Rampa descendente que salve más de 1 m: ZAGUÁN previo de pendiente ≤ 6 %, 5 m de fondo, 3,5 m de ancho y puerta de 3 m. UNIFAMILIAR: 2,5 m de fondo, 3 m de ancho y puerta de 2,5 m.", "trampa": "Te darán para la unifamiliar las medidas generales o «las del CTE». La reducción no vale si el garaje es común a varias viviendas." },
    { "titulo": "Plazas de garaje: medidas mínimas", "art": "Art. 8.4", "regla": "PLAZA: plana, pendiente ≤ 6 %; 2,3 × 4,7 m con acceso frontal y 2,2 × 5 m en línea; con pared lateral, 2,8 × 4,7 m. Acceso sin obstáculos hasta 5 m; si es más largo, condiciones de pasillo.", "trampa": "Te pondrán 4 o 10 %, 2,3 × 5 o 2 × 5 m. Con pared, los elementos reducen la ANCHURA a 2,5 m en 2,5 m del fondo." },
    { "titulo": "Qué anexos se cumplen en obra nueva y cuáles en una reforma", "art": "Arts. 1.1 y 1.5", "regla": "Vivienda de nueva planta, de nueva creación o con rehabilitación equiparable: anexo II completo y anexo I. Reforma o rehabilitación parcial: anexo I y las condiciones del anexo II COMPATIBLES con la intervención.", "trampa": "Te dirán «solo anexo I», «solo anexo II» o pondrán el «compatibles» en el anexo I: el anexo I lo cumple toda vivienda (art. 3.1 del DF)." },
    { "titulo": "Cuándo una rehabilitación cuenta como obra nueva", "art": "Arts. 1.2 a 1.4", "regla": "Rehabilitación equiparable a obra nueva: afecta a todas las viviendas y el PEM/m² construido supera el 70 % del módulo ponderado (se suman 5 años), o hay vaciado total o reposición de más del 60 % de forjados.", "trampa": "70 % es del presupuesto; 60 %, de los forjados sin contar la cubierta. Vaciado y forjados valen sea cual sea el presupuesto." },
    { "titulo": "Baños y aseos según el número de dormitorios", "art": "Arts. 16.3 y 16.5", "regla": "Dotación: hasta 3 dormitorios, 1 BAÑO; 4 o más, 1 BAÑO + 1 ASEO. Si todos los dormitorios tienen baño privativo, basta un cuarto inodoro con acceso desde la circulación.", "trampa": "Te pondrán el corte en 2 dormitorios o «2 baños»: con 3 dormitorios basta un baño, y nunca se exigen 2 baños." },
    { "titulo": "Luz y ventilación de la escalera común", "art": "Art. 6.3", "regla": "Escalera común: luz y ventilación directas SIEMPRE, a espacio exterior o patio interior: 1 m² por planta, 0,3 m² practicables. Cenital admitida si el punto más alto del lucernario está a menos de 17 m de la cota del portal.", "trampa": "Te dirán «exclusivamente exterior», sistemas mecánicos, 15 m o un número de plantas: la cenital vale y su límite es la altura de 17 m." },
    { "titulo": "Patios interiores y de manzana: medidas mínimas", "art": "Art. 7", "regla": "Patio interior o de parcela: cilindro de ø 3 m y 0,25 H; superficie de 12 m² y H²/10; luces rectas de 3 m. Patio de manzana: espacio exterior si cabe un cilindro de 12 m.", "trampa": "Rigen ambas cifras: con H = 20 m, cilindro de 5 m y 40 m² (si es cuadrado, lado ≥ 6,32 m). 10 m², 9 m² o 0,3 H son falsos." },
    { "titulo": "Ascensor: cuándo es obligatorio y tamaño de la cabina", "art": "Art. 4", "regla": "Ascensor obligatorio si alguna vivienda tiene su acceso en planta TERCERA, sin contar la baja. Cabina: 1,20 × 1 m hasta 16 viviendas; 1,40 × 1,10 m con más de 16. Máximo 24 viviendas por ascensor.", "trampa": "PB+2 no obliga, pero en nueva planta se deja el hueco. Con 20 viviendas basta un ascensor de 1,40 × 1,10 m." },
    { "titulo": "Cocina independiente: a qué piezas no puede dar paso", "art": "Art. 14.3", "regla": "La cocina independiente no es paso obligado a ninguna dependencia, salvo despensa, oficio o tendedero, ni da acceso directo a DORMITORIO o ASEO.", "trampa": "No hay excepción por número de dormitorios ni por ser nueva planta: un dormitorio de servicio con acceso desde la cocina está prohibido." },
    { "titulo": "A qué espacios tienen que abrir las ventanas de cada pieza", "art": "Arts. 19.1 y 19.6", "regla": "SALAS DE ESTAR y DORMITORIOS no se iluminan a través de galerías de uso común. El estar abre a ESPACIO EXTERIOR o PATIO DE MANZANA (salvo unifamiliar); cocina, comedor y dormitorios, también a PATIO DE PARCELA.", "trampa": "La prohibición de galerías solo nombra estar y dormitorios, no todas las piezas, y no tiene excepción para galerías abiertas." },
    { "titulo": "Pasillos, puertas y escalera dentro de la vivienda: medidas", "art": "Art. 18", "regla": "Circulación interior: vestíbulo con cuadrado de 1,10 m; pasillo de 90 cm (estrechamientos de 80 cm); puertas de paso de 80 cm; escalera interior de 90 cm, huella ≥ 27 cm y contrahuella ≤ 19 cm.", "trampa": "Te darán 60 o 70 cm para las puertas: son 80 cm. Los 60 cm son el ancho libre de cada lavabo, inodoro o bidé (16.7)." },
    { "titulo": "Cómo se mide la superficie construida y la útil", "art": "Art. 21", "regla": "Construida: perímetro EXTERIOR de fachadas y ejes de medianeras + 50 % de terrazas y balcones privativos + 100 % de miradores y tendederos cerrados + parte proporcional de elementos comunes. Útil: se descuenta lo de altura libre < 1,50 m.", "trampa": "Te dirán perímetro interior o tendedero cerrado al 50 %. La plaza de garaje mide su rectángulo, sin pasillos ni rampas." },
  ],
  tablas: [
    {
      "titulo": "Piezas mínimas de la vivienda (arts. 11–16)",
      "columnas": ["Pieza", "Superficie", "Figura o dotación"],
      "filas": [
        ["Vivienda", "30 m² útiles", "Estar, dormitorio, baño y cocina"],
        ["Estar (1 o 2 dormitorios)", "12 m²", "Rectángulo de 2,7 × 3,5 m"],
        ["Estar y cocina en un espacio", "+4 m²", "El mismo rectángulo en el estar"],
        ["Cocina", "5 m² (1 dormitorio); 7 m² (resto)", "3 × 1,60 m o cuadrado de 2,20 m"],
        ["Dormitorio principal", "10 m²", "Cuadrado de 2,50 m"],
        ["Resto de dormitorios", "8 m²", "Cuadrado de 2,40 m o 4 × 2 m"],
        ["Baño / aseo", "2,50 m² / 1,70 m²", "Ducha, inodoro y lavabo / ducha o bañera, inodoro y lavabo"],
        ["Cuarto inodoro", "1,50 m² (0,9 m de ancho)", "Inodoro y lavabo"],
      ],
    },
    {
      "titulo": "Huecos y superficies que se confunden",
      "columnas": ["Elemento", "Mínimo", "Art."],
      "filas": [
        ["Hueco practicable del tendedero cerrado", "1,20 m²", "17.4"],
        ["Superficie del tendedero cerrado", "2,4 m²", "17.4"],
        ["Apertura de la escalera, por planta", "1 m² (0,3 m² practicables)", "6.3.1"],
        ["Hueco de la escalera con luz cenital", "1 m² (1,3 m² si no es central)", "6.3.4.a"],
        ["Lucernario de la escalera", "2 m² (< 45°) o 3 m²; ventilación de 0,80 m²", "6.3.4.b"],
        ["Ventilación en la coronación del patio tendedero", "2 m²", "17.7"],
        ["Toma de aire del patio tendedero", "0,10 m²", "17.7"],
        ["Hueco de iluminación de una pieza", "1 m² y 10 % de la superficie útil", "19.2"],
      ],
    },
  ],
};
