// Repaso de 15 minutos del tema E1: las reglas que Marcos más falla y las que más caen en exámenes reales.
// Ver la explicación en src/data/repasos.js.
export default {
  tema: "E1",
  actualizado: "2026-12-14",
  reglas: [
    { "art": "Art. 17.3, 2.º párrafo", "regla": "EN TODO CASO, el PROMOTOR responde SOLIDARIAMENTE con los demás agentes ante los posibles adquirentes de los daños materiales por vicios o defectos de construcción.", "trampa": "Te dirán «subsidiariamente» o «solo con culpa»: responde solidariamente aunque la culpa sea solo del constructor. El «en todo caso» es solo para el promotor." },
    { "art": "Arts. 17.2 y 17.3", "regla": "Responsabilidad PERSONAL E INDIVIDUALIZADA, por actos u omisiones propios y de quienes se deba responder. SOLIDARIA si no se individualiza la causa o no puede precisarse el grado de intervención de cada agente.", "trampa": "«Únicamente por actos propios» es falso. «Solidaria cuando SÍ puede precisarse el grado de intervención» está al revés." },
    { "art": "Art. 17.7", "regla": "Quien ACEPTA dirigir una obra que no ha proyectado ASUME las omisiones, deficiencias o imperfecciones del proyecto, y puede repetir contra el proyectista. Los firmantes del certificado final de obra responden de su veracidad y exactitud.", "trampa": "Te dirán «no asumirá»: sí las asume. Proyecto o dirección de obra contratados conjuntamente con varios técnicos: responden SOLIDARIAMENTE (arts. 17.5 y 17.7)." },
    { "art": "Art. 17.1", "regla": "Desde la recepción SIN RESERVAS o la subsanación: 10 AÑOS por vicios estructurales que comprometan resistencia y estabilidad; 3 AÑOS por incumplir la HABITABILIDAD del art. 3.1.c; 1 AÑO, solo el CONSTRUCTOR, por acabados.", "trampa": "Tres años es habitabilidad (humedades, ruido, energía), no seguridad ni funcionalidad. El año de acabados solo lo responde el constructor." },
    { "art": "Art. 18.1", "regla": "La ACCIÓN por daños materiales PRESCRIBE a los DOS AÑOS desde que se PRODUCEN los daños, sin perjuicio de las acciones por incumplimiento contractual.", "trampa": "No se cuenta desde la recepción: el daño surge dentro del plazo de 10, 3 o 1 año y desde entonces hay 2 años (daño 10-6-2027 → hasta 10-6-2029)." },
    { "art": "Art. 18.2", "regla": "La acción de REPETICIÓN entre agentes, o de los aseguradores contra ellos, prescribe a los DOS AÑOS desde la FIRMEZA de la resolución judicial condenatoria o desde la indemnización extrajudicial.", "trampa": "Mismo plazo de dos años, distinto inicio: la repetición no se cuenta desde los daños ni desde la recepción." },
    { "art": "Art. 6.2", "regla": "El ACTA DE RECEPCIÓN la firman, AL MENOS, el PROMOTOR y el CONSTRUCTOR. Se le adjunta el certificado final de obra, suscrito por el director de obra y el director de la ejecución.", "trampa": "Te meten a la dirección facultativa como firmante obligatorio del acta: los directores firman el certificado final, no el acta." },
    { "art": "Arts. 6.4 y 6.5", "regla": "Salvo pacto, recepción en los 30 DÍAS siguientes a la terminación acreditada en el certificado final, contados desde la NOTIFICACIÓN escrita al promotor. Sin reservas ni rechazo motivado por escrito en esos 30 días, es TÁCITA.", "trampa": "Los plazos de responsabilidad y garantía empiezan con el acta de recepción o con la recepción tácita, no con el certificado final de obra." },
    { "art": "Art. 7", "regla": "LIBRO DEL EDIFICIO: proyecto con las modificaciones aprobadas (lo facilita el director de obra al promotor), acta de recepción, relación de agentes e instrucciones de uso y mantenimiento. Se entrega a los USUARIOS FINALES.", "trampa": "No va al Ayuntamiento, a la comunidad autónoma ni al director de la ejecución, y no incluye los estatutos de la comunidad de propietarios." },
    { "art": "Art. 2.2", "regla": "Requieren PROYECTO: obra nueva, salvo construcciones sencillas de una planta sin uso residencial ni público; intervenciones que alteren la configuración arquitectónica; y en catalogados, la intervención total o la parcial que afecte a elementos protegidos.", "trampa": "Alterar la configuración es intervención total, o parcial que cambie esencialmente composición exterior, volumetría o estructura, o el USO característico: colegio a viviendas, sí; redistribución interior, no." },
    { "art": "Arts. 2.1, 10, 12 y 13", "regla": "Grupo a) (administrativo, sanitario, religioso, residencial, DOCENTE y cultural): proyectista y director de obra, ARQUITECTO; director de la ejecución, ARQUITECTO TÉCNICO. Grupo b), con el industrial: ingeniero, ingeniero técnico o arquitecto.", "trampa": "Una escuela de ingeniería es uso docente, grupo a): solo arquitecto. El arquitecto técnico solo puede proyectar en el grupo c)." },
    { "art": "Art. 3.1", "regla": "FUNCIONALIDAD: utilización, accesibilidad, telecomunicaciones y servicios postales. SEGURIDAD: estructural, incendio y utilización. HABITABILIDAD: higiene, salud y medio ambiente; ruido; ahorro de energía y aislamiento térmico; otros aspectos funcionales.", "trampa": "Ahorro de energía es HABITABILIDAD; accesibilidad y telecomunicaciones, FUNCIONALIDAD; seguridad estructural nunca es funcionalidad. «Otros aspectos funcionales» va en habitabilidad." },
    { "art": "Arts. 12.3 y 13.2", "regla": "DIRECTOR DE OBRA: verifica el replanteo y la adecuación de cimentación y estructura al terreno; modifica el proyecto a requerimiento o con conformidad del promotor. DIRECTOR DE LA EJECUCIÓN: verifica la recepción de productos ordenando ensayos.", "trampa": "Certificaciones parciales y liquidación final: las elabora y suscribe el director de la ejecución; el director de obra solo las conforma." },
    { "art": "Art. 14", "regla": "ENTIDADES de control: una declaración responsable ante la comunidad autónoma de su domicilio social o profesional. LABORATORIOS: una por cada establecimiento físico. Con ella actúan en todo el territorio español.", "trampa": "No hay licencia ni autorización previa: basta la DECLARACIÓN RESPONSABLE. Entregan los resultados al autor del encargo y al responsable de su recepción: el director de la ejecución u otro agente según la fase (14.3.a)." },
    { "art": "Art. 19.9", "regla": "Salvo pacto, las garantías NO cubren: daños corporales o no materiales, inmuebles contiguos, bienes muebles, obras posteriores a la recepción (salvo subsanaciones), mal uso o falta de mantenimiento, ni incendio o explosión salvo por instalaciones propias.", "trampa": "«Cubren daños a contiguos, a muebles o a personas»: todas falsas. Tampoco cubren partes con reservas hasta que su subsanación conste en nueva acta." },
  ],
  tablas: [
    { "titulo": "Esquema 1-3-10 (arts. 17.1 y 19)", "columnas": ["Plazo", "Daños", "Tomador de la garantía", "Capital mín. · franquicia"], "filas": [
      ["1 año", "Acabados (responde solo el constructor)", "Constructor; o retención del 5 % por el promotor", "5 % · prohibida"],
      ["3 años", "Habitabilidad (art. 3.1.c)", "Promotor", "30 % · máx. 1 %"],
      ["10 años", "Estructura: resistencia mecánica y estabilidad", "Promotor", "100 % · máx. 1 %"],
      ["Base", "Desde la recepción sin reservas o la subsanación", "Prima pagada en la recepción", "% del coste final de ejecución material con honorarios; franquicia por unidad registral"],
    ] },
    { "titulo": "Titulación habilitante (arts. 2.1, 10, 12 y 13)", "columnas": ["Grupo", "Usos", "Proyectista y director de obra", "Director de la ejecución"], "filas": [
      ["a)", "Administrativo, sanitario, religioso, residencial, docente y cultural", "Arquitecto", "Arquitecto técnico"],
      ["b)", "Industrial, energía, transporte, agropecuario, telecomunicaciones…", "Ingeniero, ingeniero técnico o arquitecto", "Arquitecto técnico si dirige un arquitecto; si no, cualquiera de los cuatro"],
      ["c)", "Los demás (p. ej., comercial)", "Arquitecto, arquitecto técnico, ingeniero o ingeniero técnico", "Cualquiera de los cuatro"],
    ] },
    { "titulo": "Quién firma o hace qué", "columnas": ["Documento o acto", "Quién", "Arts."], "filas": [
      ["Acta de replanteo o de comienzo", "Constructor, director de obra y director de la ejecución", "11.2.f, 12.3.e, 13.2.e"],
      ["Libro de Órdenes y Asistencias", "Director de obra y director de la ejecución", "12.3.c, 13.2.d"],
      ["Certificaciones parciales y liquidación final", "Elabora y suscribe el director de la ejecución; conforma el director de obra", "12.3.e, 13.2.e"],
      ["Certificado final de obra", "Director de obra y director de la ejecución", "12.3.e, 13.2.e"],
      ["Acta de recepción", "Al menos, promotor y constructor", "6.2"],
      ["Documentación de la obra ejecutada", "La elabora el director de obra y la entrega al promotor", "7, 12.3.f"],
      ["Seguros y garantías del art. 19", "Seguros: el promotor, salvo el de 1 año, que toma el constructor. Garantías: el constructor", "9.2.d, 11.2.h, 19.2.a"],
    ] },
  ],
};
