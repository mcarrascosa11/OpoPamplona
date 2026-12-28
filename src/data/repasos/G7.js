// Repaso de 15 minutos del tema G7: las reglas que Marcos más falla y las que más caen en exámenes reales.
// Ver la explicación en src/data/repasos.js.
export default {
  tema: "G7",
  actualizado: "2026-12-28",
  reglas: [
    { "titulo": "Declaración de lesividad: cuando la Administración va contra un acto suyo", "art": "Art. 107.1", "regla": "LESIVIDAD: la Administración declara lesivos sus actos FAVORABLES que sean ANULABLES (art. 48) y después los IMPUGNA ante el contencioso-administrativo. No los anula ella misma.", "trampa": "Te dirán que los anulables no admiten lesividad o que se pide al juez. Los NULOS van por el art. 106, en cualquier momento." },
    { "titulo": "Plazos de la declaración de lesividad", "art": "Art. 107.2-3", "regla": "La lesividad no puede declararse pasados CUATRO AÑOS desde que se DICTÓ el acto, y exige AUDIENCIA previa. Si a los SEIS MESES de iniciado el procedimiento no se ha declarado, CADUCA.", "trampa": "Cuentan los cuatro años desde la NOTIFICACIÓN, o convierten los seis meses en un límite desde la notificación del acto." },
    { "titulo": "Quién declara la lesividad según la Administración", "art": "Art. 107.4-5", "regla": "Acto de la Administración LOCAL: declara la lesividad el PLENO o, en su defecto, el órgano colegiado superior de la entidad. Estado y CCAA: el órgano competente en la materia.", "trampa": "Ofrecen el Alcalde, la Junta de Gobierno Local o «el órgano competente en la materia», que solo vale para Estado y CCAA." },
    { "titulo": "Caducidad de un procedimiento iniciado a solicitud: aviso y plazo", "art": "Art. 95.1-2", "regla": "Caducidad a solicitud: paralizado por causa del INTERESADO, se le ADVIERTE de que caducará a los TRES MESES; pasados sin actividad, se ARCHIVA y se le notifica. Esa resolución es recurrible.", "trampa": "No caduca por dejar de cumplir trámites que no sean indispensables para resolver: solo se pierde ese trámite (95.2)." },
    { "titulo": "Qué efecto tiene la caducidad sobre la prescripción", "art": "Art. 95.3", "regla": "La caducidad NO produce por sí sola la PRESCRIPCIÓN de las acciones, pero los procedimientos caducados NO INTERRUMPEN el plazo de prescripción.", "trampa": "Invierten la segunda mitad («sí interrumpen») o suman la duración del procedimiento caducado. La prescripción sigue corriendo como si no hubiera existido." },
    { "titulo": "Alzada y reposición: plazo para interponer y plazo para resolver", "art": "Arts. 122 y 124", "regla": "Contra acto expreso, alzada y reposición se interponen en UN MES. Plazo para resolver: alzada, TRES MESES; reposición, UN MES. Si el acto no es expreso, en cualquier momento tras el silencio.", "trampa": "Ni alzada ni reposición tienen dos meses. Tres meses es para RESOLVER la alzada, no para interponerla ni para la reposición." },
    { "titulo": "Alzada contra un silencio negativo: qué pasa si tampoco la resuelven", "art": "Arts. 122.2 y 24.1", "regla": "Alzada contra la desestimación por silencio de una solicitud: si no se resuelve en TRES MESES, se entiende ESTIMADA, salvo petición, dominio o servicio público, medio ambiente y responsabilidad patrimonial.", "trampa": "Te dirán «silencio siempre negativo» o «un mes». En la alzada ordinaria el silencio es desestimatorio; esta es la excepción." },
    { "titulo": "Alzada o reposición: contra qué actos va cada una y quién resuelve", "art": "Arts. 121 y 123", "regla": "ALZADA: contra actos que NO ponen fin a la vía administrativa, la resuelve el SUPERIOR JERÁRQUICO (se presenta ante él o ante el que dictó el acto, art. 121.2). REPOSICIÓN: POTESTATIVA, contra los que SÍ la ponen, ante el MISMO órgano que los dictó.", "trampa": "Intercambian «pone fin» y «no pone fin». Contra un acto que no pone fin a la vía solo cabe alzada, no reposición." },
    { "titulo": "Qué se puede recurrir en alzada o reposición y qué no", "art": "Art. 112", "regla": "Alzada y reposición caben contra RESOLUCIONES y actos de trámite CUALIFICADOS (deciden el fondo, impiden continuar, causan indefensión o perjuicio irreparable). Contra DISPOSICIONES GENERALES NO cabe recurso en vía administrativa.", "trampa": "Te ofrecen alzada, reposición o extraordinario de revisión contra un reglamento o un plan aprobado: en la Ley 39/2015, ninguno, porque el plan también es una disposición de carácter general (112.3). La alzada foral ante el TAN es otra vía (art. 333 LF 6/1990). El recurso de amparo no es recurso administrativo." },
    { "titulo": "Qué resoluciones ponen fin a la vía administrativa", "art": "Art. 114.1", "regla": "Ponen fin a la vía administrativa, entre otros: resoluciones de ALZADA, de órganos SIN SUPERIOR JERÁRQUICO (salvo ley), acuerdos finalizadores y resoluciones de RESPONSABILIDAD PATRIMONIAL, sea cual sea la relación.", "trampa": "Suele preguntarse con «todas son correctas», y lo son. Contra la resolución de alzada solo cabe, en vía administrativa, el extraordinario de revisión (122.3)." },
    { "titulo": "Si recurrir un acto suspende o no su ejecución", "art": "Art. 117", "regla": "Recurrir NO SUSPENDE la ejecución, salvo disposición en contrario. El órgano puede suspender si hay perjuicio de imposible o difícil reparación o causa de NULIDAD; sin respuesta en UN MES, queda suspendida.", "trampa": "Te dirán que suspende total o parcialmente. Ante el TAN es más estricto: no suspende y el Tribunal no puede suspender (339)." },
    { "titulo": "Informes en un procedimiento: carácter, plazo y qué pasa si no llegan", "art": "Art. 80", "regla": "Salvo disposición expresa en contrario, los informes son FACULTATIVOS y NO VINCULANTES, y se emiten en DIEZ DÍAS. Si no llegan, se PUEDE PROSEGUIR, salvo que sea PRECEPTIVO: entonces puede suspenderse el plazo para resolver.", "trampa": "Te ofrecen «preceptivos», «vinculantes» o sus mezclas; y, ante el retraso, caducidad o «proseguir en todo caso»." },
    { "titulo": "Declaración responsable: qué se declara y desde cuándo se puede empezar", "art": "Art. 69", "regla": "DECLARACIÓN RESPONSABLE: el interesado manifiesta que CUMPLE los requisitos, DISPONE de la documentación, la PONDRÁ a disposición y MANTENDRÁ el cumplimiento. Con ella o con la comunicación se actúa DESDE EL DÍA DE SU PRESENTACIÓN.", "trampa": "Te dirán «desde el día siguiente» o quitarán uno de los cuatro compromisos. Falsedad u omisión ESENCIAL: imposibilidad de continuar (69.4), no nulidad." },
    { "titulo": "Recurso de alzada ante el Tribunal Administrativo de Navarra (TAN)", "art": "LF 6/1990, arts. 333 y 337-339", "regla": "Alzada ante el TAN: POTESTATIVA y GRATUITA; legitimados los VECINOS aunque no les afecte; UN MES contra acto expreso; se resuelve en SEIS MESES (silencio desestimatorio); NO suspende la ejecución.", "trampa": "Te dirán dos meses para interponer o tres para resolver. Es una vía más, junto a los recursos generales; sus resoluciones agotan la vía administrativa foral (333)." },
  ],
  tablas: [
    {
      "titulo": "Revisión de oficio (arts. 106-109)",
      "columnas": ["Vía", "Qué actos", "Requisito", "Plazo"],
      "filas": [
        ["Nulidad (106)", "Nulos del art. 47.1 que agoten la vía o no recurridos en plazo", "Dictamen FAVORABLE del Consejo de Estado u órgano consultivo autonómico", "En cualquier momento; iniciada de oficio, caduca a los 6 meses"],
        ["Lesividad (107)", "FAVORABLES anulables (art. 48)", "Audiencia; luego, contencioso. Local: el Pleno", "4 años desde que se dictó; caduca a los 6 meses"],
        ["Revocación (109.1)", "De GRAVAMEN o desfavorables", "Sin dispensa ilegal ni contraria a la igualdad, al interés público o al ordenamiento", "Mientras no prescriba"],
        ["Rectificación (109.2)", "Errores materiales, de hecho o aritméticos", "De oficio o a instancia", "En cualquier momento"],
      ],
    },
    {
      "titulo": "Recursos: contra qué y plazos",
      "columnas": ["Recurso", "Contra qué", "Interponer", "Resolver"],
      "filas": [
        ["Alzada (121-122)", "Actos que NO ponen fin a la vía; ante el superior", "1 mes (acto expreso)", "3 meses"],
        ["Reposición (123-124)", "Actos que ponen fin a la vía; potestativo, mismo órgano", "1 mes (acto expreso)", "1 mes"],
        ["Extraordinario de revisión (125-126)", "Actos FIRMES, por 4 causas tasadas", "Causa a): 4 años desde la notificación; resto: 3 meses", "3 meses; silencio desestimatorio"],
        ["Alzada ante el TAN (337-338)", "Actividad de entidades locales sujeta al contencioso; potestativo y gratuito", "1 mes (acto expreso)", "6 meses; silencio desestimatorio"],
      ],
    },
    {
      "titulo": "Plazos del procedimiento (Título IV)",
      "columnas": ["Trámite", "Plazo", "Art."],
      "filas": [
        ["Subsanar la solicitud (si no, desistido)", "10 días, ampliable hasta 5", "68"],
        ["Período de prueba", "10 a 30 días; extraordinario, hasta 10", "77.2"],
        ["Emitir informes", "10 días", "80.2"],
        ["Audiencia", "10 a 15 días", "82.2"],
        ["Información pública", "Mínimo 20 días", "83.2"],
        ["Terceros que piden seguir tras desistimiento o renuncia", "10 días", "94.4"],
        ["Caducidad tras la advertencia", "3 meses", "95.1"],
      ],
    },
  ],
};
