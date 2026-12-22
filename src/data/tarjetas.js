/* ==================================================================
   TARJETAS DEL NÚCLEO
   Lo que hay que saber de memoria de cada artículo de src/data/nucleo.js,
   con huecos: lo que va entre {{ }} se tapa y se dice de memoria. Son los
   datos que el tribunal cambia para hacer las opciones falsas.
   Formato: { [clave del artículo]: ["frase con {{huecos}}", ...] }.
   Salen de las explicaciones de las preguntas y de las reglas de los
   repasos de 15 minutos, ya comprobadas con el texto de cada tema
   (vigente el 21-05-2026).
   ================================================================== */
export const TARJETAS = {
  "E29|1/2017|art. 49": [
    "Son {{estructurantes}}: clases de suelo y categorías del no urbanizable, sistemas {{generales}}, edificabilidad, usos {{globales}} y % de vivienda protegida del urbanizable, y las normas de {{protección}} del no urbanizable.",
    "Son {{pormenorizadas}}: sistemas {{locales}} y áreas de {{reparto}} con su aprovechamiento {{tipo}}.",
  ],
  "E35|1/2017|art. 190": [
    "La licencia es control previo de carácter {{reglado}} y {{declarativo}}. La primera ocupación y el cambio de uso: {{sí}} necesitan licencia.",
    "Parcelaciones incluidas en un proyecto de reparcelación: {{no}} necesitan licencia. Sondeos, catas y ensayos: {{declaración responsable o comunicación}}.",
  ],
  "E6|DB-SUA|SUA 1.4": [
    "Uso restringido: anchura mínima {{0,80 m}}, contrahuella máxima {{20 cm}} y huella mínima {{22 cm}}.",
    "Uso general: contrahuella entre {{13}} y {{18,5}} cm; en zonas de uso público sin ascensor alternativo, máximo {{17,5 cm}}.",
  ],
  "E30|1/2017|art. 110": [
    "Permitidas (sin autorización, pero {{con licencia}}): casetas de aperos o animales de hasta {{15 m²}}, cierres y ampliación agrícola o ganadera de menos del {{20 %}}.",
    "Autorizables (autorización {{del 117}} y licencia): las constructivas {{no permitidas}} y los {{cambios de uso}} en edificios que ya existen.",
  ],
  "E45|851/2021|art. 5": [
    "Itinerario peatonal accesible: anchura libre {{1,80 m}} en todo el recorrido (sin excepción de 1,50), altura libre {{2,20 m}} y pendiente longitudinal máxima {{6 %}}.",
  ],
  "E13|10/2010|art. 7": [
    "Precio final por m² útil de vivienda y garaje anejo: VPO ≤ {{1,30}} veces el {{módulo ponderado}}; precio tasado ≤ {{1,50}} veces. Otros anejos: ≤ {{40 %}} del precio máximo del m² útil de vivienda.",
    "En un mismo edificio (portal completo) pueden coexistir viviendas {{libres}} y protegidas si lo permite la normativa urbanística; entonces {{no}} se aplica la repercusión máxima del suelo y la urbanización.",
    "Solo {{dos}} tipos: VPO y {{precio tasado}}. VPO: propiedad (plena o en derecho de superficie), arrendamiento, arrendamiento asequible o cesión de uso. Precio tasado: {{únicamente}} propiedad plena o derecho de superficie.",
  ],
  "E7|DA DB-SUA/2|tabla 2": [
    "Edificio existente, rampas en itinerario accesible: hasta 3 m, {{12 %}}; hasta 10 m, {{10 %}}; hasta 15 m, {{8 %}}; sin límite de longitud, {{6 %}}.",
    "Edificio existente, accesos: desnivel de hasta {{5 cm}} salvado con pendiente máxima del {{25 %}}.",
  ],
  "E35|1/2017|art. 197": [
    "Cambia el plan y hay licencia pero las obras no han empezado: se declara {{extinguida su eficacia}} en lo disconforme, fijando antes la {{indemnización}}.",
    "La prórroga se pide antes de {{dos meses}} de que acaben los plazos, y vale la ordenación vigente cuando se {{concedió}} la licencia.",
  ],
  "E18|142/2004|anexo I, art. 11": [
    "Vivienda existente: estar con cocina {{12 m²}} + dormitorio {{8 m²}} + aseo {{1,5 m²}} = {{21,5 m²}}. Los demás dormitorios, al menos {{6 m²}}.",
    "El dormitorio tiene que ser una habitación {{propia}}: un estudio de una sola estancia {{no}} cumple.",
  ],
  "E4|513/2017|anexo I": [
    "Zona protegida por hidrantes: recorrido real horizontal a cualquier hidrante inferior a {{100 m}} en zona urbana y {{40 m}} en el resto.",
  ],
  "E28|7/2015|art. 21": [
    "La ley estatal no clasifica el suelo. Todo está en una de dos situaciones básicas: {{rural}} o {{urbanizado}}.",
  ],
  "E28|7/2015|art. 7": [
    "Transformación urbanística: actuaciones de {{urbanización}} (nueva, y reforma o renovación) y de {{dotación}}.",
    "Nueva edificación, sustitución y rehabilitación son actuaciones {{edificatorias}}, aunque necesiten obras complementarias de {{urbanización}}.",
  ],
  "E30|1/2017|art. 92": [
    "No urbanizable de {{protección}}: por legislación sectorial, ordenación territorial o riesgos. De {{preservación}}: lo fija justificadamente {{el planeamiento municipal}}. Si coinciden regímenes, rige {{el más restrictivo}}.",
    "{{Ocho}} subcategorías: cuatro de valor (paisajístico, {{ambiental}}, explotación natural, {{cultural}}) y cuatro de función (modelo de desarrollo, {{riesgos}}, {{infraestructuras}}, actividades especiales).",
  ],
  "E30|1/2017|art. 96": [
    "Patrón «todo es {{10 %}}; cambia {{de qué}}»: consolidado edificatorio, máx. {{10 %}} de la {{finca}} (lo de fuera de alineaciones); dotación, {{10 %}} del {{incremento}} (excepcional {{5}}–{{15 %}}); no consolidado, {{10 %}} del {{aprovechamiento}}, salvo mera sustitución sin incremento.",
  ],
  "E29|1/2017|art. 7": [
    "Todo instrumento: exposición pública ≥ {{20 días}} antes de la aprobación definitiva. Participación consultiva {{previa}} a la inicial: instrumentos territoriales del 28.1, PGM, Parciales, Especiales, PEAU y modificaciones con nueva urbanización.",
  ],
  "E1|38/1999|art. 2": [
    "Necesitan {{proyecto}}: obra nueva (salvo construcción sencilla de {{una planta}} sin uso residencial ni público), intervenciones que cambien la configuración arquitectónica y las de edificios {{catalogados}}.",
    "Grupo a) (administrativo, sanitario, religioso, residencial, {{docente}} y cultural): proyecta y dirige {{arquitecto}}; dirige la ejecución {{arquitecto técnico}}.",
  ],
  "E51|45/2011|anexo PN3": [
    "Áreas de Especial Protección: el Plan de Ordenación Territorial las recoge con carácter {{orientativo}}; las delimita exactamente {{el planeamiento urbanístico municipal}}.",
    "Tres subcategorías: valor {{ambiental}}, {{paisajístico}} y {{cultural}}. Su régimen es de aplicación {{directa}} y {{mínimo}}: el plan municipal puede ser más {{restrictivo}}.",
  ],
  "E51|45/2011|anexo PN9": [
    "Unidad de paisaje: fragmento del territorio de notable {{magnitud}}. Componente: estructura {{concreta}}, identificable y {{medible}}.",
    "Paisajes naturales: elevada {{naturalidad}} (foces, cortados). Paisajes {{singulares}}: excepcional valor {{identitario}} (Eunate, Higa de Monreal). Se hará un {{Plan de Paisaje de Navarra}}.",
  ],
  "E3|DB-SI|SI 1.1": [
    "Sector de incendio máximo: {{2.500 m²}} en Residencial Vivienda, Administrativo, Residencial Público, Comercial y Pública concurrencia; Docente de varias plantas, {{4.000 m²}}. Con extinción automática, esas superficies se {{duplican}}.",
    "Zona de uso subsidiario con sector propio: Residencial Vivienda siempre; alojamiento, Administrativo, Comercial o Docente > {{500 m²}}; Pública concurrencia > {{500 personas}}; Aparcamiento > {{100 m²}}.",
  ],
  "E3|DB-SI|SI 1.2": [
    "Riesgo especial {{bajo}} en todo caso: contadores de electricidad, maquinaria de {{ascensores}}, grupo electrógeno, climatización y garaje de hasta {{100 m²}} o de {{unifamiliar}}. Trasteros: a partir de {{50 m²}}.",
    "Paredes y techos: riesgo bajo {{EI 90}}, medio {{EI 120}}, alto {{EI 180}}. Recorrido hasta una salida del local: {{25 m}}.",
  ],
  "E18|142/2004|anexo I, art. 7": [
    "Vivienda existente, patio al que abren dormitorios o estar: {{6 m²}}, círculo inscrito de {{2 m}} y luces rectas de {{2 m}}.",
  ],
  "E30|1/2017|art. 117": [
    "Todo va de {{dos}} en {{dos}}: el ayuntamiento remite en {{2 meses}}; el Departamento resuelve en {{2 meses}} (silencio: {{denegada}}); se ejecuta en {{2 años}} desde la autorización o queda {{ineficaz}}. Única excepción: {{5 años}} para reponer los terrenos al cesar.",
  ],
  "E8|DB-HE|HE 1": [
    "Envolvente térmica (HE 1): transmitancia ({{U}} y {{K}}), control solar ({{qsol;jul}}) y permeabilidad al aire ({{Q100}} y {{n50}}). La {{inercia térmica}} no es parámetro.",
    "En uso distinto del residencial privado, el K límite depende del {{tipo de actuación}}, la {{compacidad}} y la zona climática de {{invierno}}.",
  ],
  "E31|1/2017|art. 149": [
    "{{Reparcelación}}: agrupación de las fincas de la {{unidad de ejecución}} para su nueva división ajustada al {{planeamiento}}, adjudicando las parcelas en proporción a los {{respectivos derechos}}. Supletoriamente, normas de expropiación forzosa.",
    "Objetos de la reparcelación: distribuir justamente beneficios y cargas, {{regularizar}} las fincas, {{situar}} el aprovechamiento en zonas aptas y {{localizar}} en parcelas el que corresponda a la Administración actuante.",
    "Todos los sistemas exigen reparcelación, salvo reparto ya equitativo. Derechos < {{15 %}} de la parcela mínima: la adjudicación {{podrá}} sustituirse por metálico. El exceso de aprovechamiento privado va a la Administración, al Patrimonio Municipal del Suelo.",
  ],
  "E29|1/2017|art. 58": [
    "Todo PGM, también en municipios ≤ {{3.000}} hab., = {{estrategia y modelo}} de Ocupación Territorial + {{plan urbanístico municipal}}. La Estrategia contiene el diagnóstico, el Modelo y el {{esquema}} de la ordenación estructurante.",
  ],
  "E29|1/2017|art. 60": [
    "El plan parcial ordena {{pormenorizadamente}} un sector {{urbanizable}}. Puede cambiar cualquier determinación {{pormenorizada}} del plan general, pero ninguna {{estructurante}}, salvo ajustar la delimitación un {{3 %}}.",
  ],
  "E29|1/2017|art. 71": [
    "La Estrategia y Modelo de Ordenación del Territorio la aprueba la {{Comisión de Ordenación del Territorio}}; el Departamento se la eleva en {{dos meses}}. Después {{sí}} puede irse ajustando durante la tramitación del plan.",
  ],
  "E1|38/1999|art. 6": [
    "El {{acta de recepción}} la firman, {{al menos}}, el {{promotor}} y el {{constructor}}. Se le adjunta el certificado final de obra, suscrito por el director de obra y el director de la ejecución.",
    "Salvo pacto, recepción en los {{30 días}} siguientes a la terminación acreditada en el certificado final, contados desde la {{notificación}} escrita al promotor. Sin reservas ni rechazo motivado por escrito en esos {{30 días}}, es {{tácita}}.",
  ],
  "E51|45/2011|art. 2": [
    "{{57}} municipios en {{seis}} subáreas: Pamplona y su área metropolitana, y valles como {{Ultzama y Basaburua}}. Fuera: {{Estella}}, Tafalla, Sangüesa, {{Lezáun}} y Barasoain.",
  ],
  "E3|DB-SI|anejo A": [
    "Ascensor de emergencia: carga {{630 kg}}, cabina de {{1,10 × 1,40 m}}, paso de {{1,00 m}} y recorrido completo en menos de {{60 s}}. En hospitales, cabina de {{1,20 × 2,10 m}}.",
    "Escalera abierta al exterior, con huecos de al menos {{5A}} m² por planta: puede valer como {{especialmente protegida}} sin necesitar {{vestíbulos de independencia}}.",
  ],
  "E14|10/2010|art. 42 bis": [
    "Se presume no habitada la vivienda sin uso residencial efectivo durante más de {{seis meses consecutivos}} en el curso de {{un año}} desde el último día de habitación.",
  ],
  "E33|1/2017|art. 230": [
    "El patrimonio municipal del suelo va a vivienda con {{protección pública}} u otros usos de {{interés social}}. Lo que se ingresa al vender: conservar y {{ampliar}} el patrimonio, obras de {{urbanización}}…",
    "No va a indemnizar edificios {{fuera de ordenación}} ni a financiar {{servicios públicos}}.",
  ],
  "E40|849/1986|art. 9 bis": [
    "Flujo preferente en suelo rural: {{no}} se permiten nuevas acampadas ni alojamiento en campings; tampoco granjas del registro ganadero.",
    "Excepción agrícola: pequeñas edificaciones de {{40 m²}} como máximo, sin aumentar la {{vulnerabilidad}}.",
  ],
  "E18|142/2004|art. 2": [
    "Antes de dar licencia para vivienda nueva, o reforma que afecte a la habitabilidad, la entidad local pide {{informe previo de habitabilidad}} al Servicio de Vivienda.",
    "Notarios, registradores y {{agentes de la propiedad inmobiliaria}} exigen cédula {{en vigor}}.",
  ],
  "E18|142/2004|art. 7": [
    "Vigencia de la cédula: clase A (vivienda nueva o rehabilitación total), {{30 años}}; clase B, {{10 años}}.",
  ],
  "E19|142/2004|anexo II, art. 8": [
    "{{Rampa}} recta: {{3 m}} de anchura y pendiente máxima del {{20 %}}. Tramo {{curvo}} de radio < {{20 m}}: {{3,5 m}} y {{15 %}}, medidos en el eje. Radio mínimo en el eje: {{6 m}}.",
    "Rampa {{descendente}} que salve más de {{1 m}}: {{zaguán}} previo de pendiente ≤ {{6 %}}, {{5 m}} de fondo, {{3,5 m}} de ancho y puerta de {{3 m}}. {{Unifamiliar}}: {{2,5 m}} de fondo, {{3 m}} de ancho y puerta de {{2,5 m}}.",
    "{{Plaza}}: plana, pendiente ≤ {{6 %}}; {{2,3}} × {{4,7 m}} con acceso frontal y {{2,2}} × {{5 m}} en línea; con pared lateral, {{2,8}} × {{4,7 m}}. Acceso sin obstáculos hasta {{5 m}}; si es más largo, condiciones de pasillo.",
  ],
  "E53|NUG|arts. 64-67": [
    "Forestal de especial protección: son autorizables las infraestructuras de {{interés general}} y las de {{iluminación de las murallas}}.",
    "Suelo de alto valor para el cultivo: las acampadas de {{un día}} son {{autorizables}}.",
  ],
  "E6|DB-SUA|anejo A": [
    "Aseos y vestuarios accesibles: no se admite iluminación con {{temporización}}.",
    "Los usos definidos son general, privado, público y {{restringido}} (máximo {{10}} personas usuarias habituales). El uso {{esporádico}} no existe.",
  ],
  "E3|DB-SI|SI 3.3": [
    "{{Una}} salida de planta: ocupación ≤ {{100 personas}} y recorrido ≤ {{25 m}} ({{35 m}} en Aparcamiento). Con {{más de una}} salida: recorrido ≤ {{50 m}}. Con extinción automática, recorridos +{{25 %}}.",
  ],
  "E3|DB-SI|SI 3.4": [
    "{{Puertas}}: A ≥ P/200 ≥ {{0,80 m}}, con hojas de {{0,60}} a {{1,23 m}} (dos hojas: hasta {{2,46 m}}). {{Pasillos}}: A ≥ P/200 ≥ {{1,00 m}}. Hospitalario: puertas ≥ {{1,05 m}} y pasillos ≥ {{2,20 m}}.",
  ],
  "E12|DB-SE-C|apdo. 4": [
    "Cimientos directos: {{zapatas}}, {{pozos}}, {{emparrillados}} y {{losas}}. Los pilotes y micropilotes son cimentación {{profunda}}.",
    "Pozos: excavación {{manual}} solo si no se alcanza el nivel freático; {{mecánica}}, en cualquier caso.",
  ],
  "E20|17/2020|anejo 3": [
    "Licencia de actividad clasificada: almacenes de {{500 m²}} construidos o más, lavaderos de vehículos y talleres de cantería {{sí}}; caminos y carreteras {{no}}.",
  ],
  "E20|17/2020|art. 44": [
    "Con la licencia de actividad clasificada hay {{dos años}} para iniciar la actividad, contados desde {{su otorgamiento}}, salvo otro plazo.",
  ],
  "E20|17/2020|art. 9": [
    "El Gobierno de Navarra otorga: evaluación ambiental, autorización ambiental {{integrada}}, autorización ambiental {{unificada}} y evaluación de {{afecciones ambientales}}. No existe la «{{específica}}».",
    "La licencia de actividad clasificada {{no}} la da el Gobierno de Navarra: es {{municipal}}.",
  ],
  "E25|1627/1997|art. 7": [
    "El plan de seguridad lo elabora {{cada contratista}} y lo aprueba {{el coordinador en ejecución}}; en obra pública, {{la Administración que adjudicó la obra}}, con informe del coordinador.",
    "Las medidas alternativas del plan no pueden {{disminuir el importe total}} del estudio.",
  ],
  "E49|2/2018|art. 114": [
    "Todas las modificaciones de un contrato juntas no pueden pasar del {{50 %}} del importe de {{adjudicación}}.",
    "Solo por motivos de {{interés público}}, y nunca para obras susceptibles de {{aprovechamiento independiente}}.",
  ],
  "G10|3/2018|art. 13": [
    "Derechos (arts. 13 a 18): acceso, {{rectificación}}, {{supresión}}, {{limitación}} del tratamiento, {{portabilidad}} y {{oposición}}. En la ley orgánica no se llama «olvido» ni entra la desconexión digital.",
  ],
  "G10|3/2018|art. 5": [
    "Responsables, encargados y cualquiera que intervenga: deber de {{confidencialidad}}, que sigue {{aunque acabe la relación}} y es {{complementario}} del secreto profesional.",
  ],
  "G2|13/1982|art. 5": [
    "Condición política de navarro: españoles con {{vecindad administrativa}} en un municipio de Navarra.",
    "Condición civil foral: se rige por {{la Compilación o Fuero Nuevo}}.",
  ],
  "E29|1/2017|art. 28": [
    "Ordenación territorial: {{Estrategia Territorial}}, Planes de {{Ordenación Territorial}}, Planes Directores de {{Acción Territorial}} y Planes y Proyectos {{Sectoriales de Incidencia Supramunicipal}}.",
    "También los Planes con {{Incidencia}} declarados expresamente, como el de {{Carreteras}}.",
  ],
  "E29|1/2017|art. 33": [
    "La Estrategia Territorial de Navarra la aprueba {{el Parlamento de Navarra}}; la actualiza {{el Gobierno de Navarra}}.",
    "Informan antes dos órganos: {{la Comisión de Ordenación del Territorio}} y {{el Consejo Social de Política Territorial}}.",
  ],
  "E29|1/2017|art. 55": [
    "En urbanizable residencial, la {{dotación supramunicipal}} (≥ {{3}} m²/100 m² residenciales; edificabilidad ≥ {{7 %}} del sector) {{no}} computa en la cesión al ayuntamiento, {{no}} suma al aprovechamiento máximo y {{no}} genera dotaciones.",
  ],
  "E29|1/2017|art. 57": [
    "El PGM establece la ordenación pormenorizada {{solo}} del suelo urbano {{consolidado}}; para el no consolidado y el urbanizable fija {{criterios generales}}. La estructurante, para todo el término (57.2).",
  ],
  "E29|1/2017|art. 61": [
    "El {{plan especial}} actúa sobre {{cualquier}} clase de suelo. El PEAU, sobre suelo urbano; si es de regeneración o renovación integrada, puede reclasificar no urbanizable para dotaciones e infraestructuras hasta el {{10 %}} del ámbito.",
  ],
  "E51|45/2011|anexo PN8": [
    "Huertas de ocio: autorizables en SNU de {{preservación}}, salvo infraestructuras y actividades especiales. La {{tradicional}}, también en {{protección}} si el PGM delimita esas zonas. Complejos de horticultura de ocio: {{solo}} en preservación, con Plan Especial.",
  ],
  "E27|23/2011|art. 3": [
    "Productor de residuos de obra: el titular de {{la licencia urbanística}}; si no hace falta licencia, el titular {{del inmueble}}.",
    "Obra de escasa entidad: residuos que no pasan de {{50 m³}}.",
  ],
  "E19|142/2004|anexo II, art. 6": [
    "Escalera común: luz y ventilación directas {{siempre}}, a espacio exterior o patio interior: {{1 m²}} por planta, {{0,3 m²}} practicables. {{Cenital}} admitida si el punto más alto del lucernario está a menos de {{17 m}} de la cota del portal.",
  ],
  "E53|NUG|arts. 74 y 75": [
    "Construcciones en no urbanizable: hasta el {{5 %}} de la parcela y {{200 m²}}; {{8 m}} a cumbrera; a {{6 m}} del eje del camino y {{3 m}} del lindero.",
  ],
  "E53|NUG|arts. 76-79": [
    "Cierres de parcela: altura máxima {{2 m}}; de obra o elementos opacos, solo hasta {{1,10 m}}.",
    "Ocupación máxima: uso industrial {{70 %}}; áreas de actividad económica {{50 %}}, con {{B+1}} y {{8 m}} de altura. Unifamiliar: {{B+2}} o 10 m.",
  ],
  "G7|39/2015|art. 112": [
    "Alzada y reposición caben contra {{resoluciones}} y actos de trámite {{cualificados}} (deciden el fondo, impiden continuar, causan indefensión o perjuicio irreparable). Contra {{disposiciones generales no}} cabe recurso en vía administrativa.",
  ],
  "G7|39/2015|art. 80": [
    "Salvo disposición expresa en contrario, los {{informes}} son {{facultativos}} y {{no vinculantes}}, y se emiten en {{diez días}}. Si no llegan, se {{puede proseguir}}, salvo que sea {{preceptivo}}: entonces puede suspenderse el plazo para resolver.",
  ],
  "G6|39/2015|art. 30": [
    "Días: {{hábiles}} (fuera sábados, domingos y festivos). Meses: de fecha a fecha; sin día equivalente, el {{último}} del mes. Último día inhábil: al siguiente {{hábil}}. Hábil para el interesado e inhábil en la sede, o al revés: {{inhábil}}.",
  ],
  "G6|39/2015|art. 4": [
    "Interesados: quienes {{promueven}} el procedimiento; quienes tienen {{derechos}} que puedan resultar afectados, aunque no lo inicien; y quienes tienen {{intereses legítimos}} afectados y se {{personan}} antes de la resolución.",
  ],
  "G6|39/2015|art. 47": [
    "Nulidad: solo las {{siete}} causas del art. 47.1. Todo lo demás, incluida la {{desviación de poder}}, es {{anulabilidad}}.",
  ],
  "E30|1/2017|art. 100": [
    "{{Tipo}} = aprovechamiento {{lucrativo}} total (con dotacional {{privado}}), homogeneizado, en m² {{construibles}} ÷ superficie total {{sin}} sistemas generales o locales {{ya existentes}}. Patrón: arriba entra lo {{privado}}; abajo sale lo {{ya existente}}. {{Medio}} (sin áreas de reparto): igual, por unidad de ejecución.",
  ],
  "E30|1/2017|art. 115": [
    "Vivienda aislada en no urbanizable: solo en suelo de {{preservación}}, unifamiliar, de residencia {{habitual}} y prevista en {{el plan municipal}}. Parcela mínima {{10.000 m²}}, con el {{50 %}} para uso agrario.",
    "Barrio rural tradicional: parcela mínima {{1.500 m²}}. En los dos casos, parcela {{indivisible}}.",
  ],
  "E14|10/2010|art. 79": [
    "Registro General de Viviendas, público: dirección, superficie, antigüedad, {{ayudas públicas}} obtenidas y si viene de un {{desahucio}}. No es público: {{el titular}} del Registro de la Riqueza Territorial.",
  ],
  "E16|61/2013|art. 48": [
    "Rehabilitación protegida: presupuesto protegible mínimo de {{2.000 €}} por vivienda.",
    "Presupuesto subvencionable: hasta el {{50 %}} del módulo ponderado por la superficie útil (máximo {{120 m²}}) más el {{20 %}} por los anejos.",
  ],
  "E2|314/2006|anejo I": [
    "Del cumplimiento del CTE, el proyecto básico solo lleva obligatoriamente {{seguridad en caso de incendio}}.",
    "También obligatorio en el básico: plano de {{emplazamiento}} y, de la memoria constructiva, solo la {{sustentación}} del edificio.",
  ],
  "E38|805/2003|art. 4": [
    "Superficie comprobada: la que mide {{el tasador}} con el plano acotado. Sin comprobar, se usa la {{menor}}.",
    "Valor de reemplazamiento neto = bruto menos la depreciación {{física}} y {{funcional}}.",
  ],
  "E52|Historia|ensanches": [
    "1945: los informes recomiendan crecer por la meseta hacia el {{noroeste}} (San Juan, Iturrama), el futuro {{III Ensanche}}.",
    "La revisión del plan de 1957, autorizada en {{1966}}, {{no}} se hizo: se dio prioridad a un {{Plan Comarcal}}. Primera zona del III Ensanche: {{1962}} y 1963.",
  ],
  "G12|ETEyCC 2030|plan de acción": [
    "Plan de Acción de la Estrategia 2030: {{5}} objetivos estratégicos, {{24}} líneas y {{74}} acciones. La mayor partida: {{LE2, actuaciones en edificios}}.",
    "Meta: rehabilitar fachadas y cubiertas del {{60 %}} de las viviendas anteriores a {{1979}}.",
  ],
  "G5|40/2015|art. 2": [
    "Sector público: Administración General del Estado, comunidades autónomas, Administración local y sector público {{institucional}} (no «constitucional»).",
    "Son Administraciones Públicas los organismos públicos y entidades de derecho {{público}}, no las de derecho {{privado}}.",
  ],
  "E13|10/2010|art. 10": [
    "Módulos anuales, desde el {{1 de enero}}. Sin ponderar = {{96 %}} del ponderado. Precio máximo del derecho de superficie: {{95 %}} del de plena propiedad.",
    "Renta máxima: {{5,40 €}} por m² útil, actualizada con {{el IPC}} ({{5,1 €}} en municipios de menos de {{10.000}} habitantes). Arrendamiento asequible: {{8,25 €}}, y sube un {{2 %}} al año.",
  ],
  "E13|10/2010|art. 3 bis": [
    "{{Derecho subjetivo}} a la vivienda: en defecto de vivienda disponible, se garantiza con un sistema de {{deducciones fiscales}} por arrendamiento abonadas de forma {{anticipada}}. Es directamente exigible ante la Administración de la Comunidad Foral.",
  ],
  "E13|10/2010|art. 34": [
    "Para conceder o renovar la {{cédula}} hace falta {{IEE apto}} o {{apto con deficiencias leves}} si es exigible y el edificio es de una persona jurídica o de una única unidad familiar o persona física.",
    "La competencia para otorgar cédulas es {{delegable}} en los Ayuntamientos. Las condiciones edificatorias de la vivienda protegida (técnicas, materiales, confort, eficiencia, ahorro) son {{única y exclusivamente}} las que fije reglamentariamente el Gobierno de Navarra.",
  ],
  "E13|10/2010|art. 9": [
    "Superficie útil máxima: VPO {{90 m²}} ({{120 m²}} familia numerosa); precio tasado {{120 m²}} ({{140 m²}} familia numerosa). Vivienda rural: además, hasta {{100 m²}} de anejos ({{120 m²}} en precio tasado).",
  ],
  "E31|1/2017|art. 139": [
    "Gastos de urbanización: obras (con la conexión a {{sistemas generales}}), {{indemnizaciones}} por derribos, plantaciones y arrendamientos, y coste del planeamiento {{de desarrollo}} y de los proyectos de {{urbanización}} y {{reparcelación}}.",
  ],
  "E31|1/2017|art. 142": [
    "Las unidades de ejecución fijan {{plazos}} de ejecución {{obligatorios}} en municipios de más de {{3.000}} hab. (o cuyo plan prevea alcanzarlos) y de más de {{1.000}} hab. en la {{Comarca de Pamplona}}. En el resto, potestativos.",
    "La {{unidad de ejecución}} permite cumplir {{conjuntamente}} cesión, equidistribución y urbanización de toda su superficie; solo en urbano {{no}} consolidado puede ser discontinua. La delimita el planeamiento pormenorizado.",
  ],
  "E31|1/2017|art. 157": [
    "Seis sistemas; elige la Administración. {{Privados}}: compensación, reparcelación voluntaria y Agente Urbanizador. {{Públicos}}: cooperación, ejecución forzosa y expropiación. Si el plan no fija sistema, se {{podrá}} entender compensación o reparcelación voluntaria.",
  ],
  "E31|1/2017|art. 158": [
    "Seis sistemas; elige la Administración. {{Privados}}: compensación, reparcelación voluntaria y Agente Urbanizador. {{Públicos}}: cooperación, ejecución forzosa y expropiación. Si el plan no fija sistema, se {{podrá}} entender compensación o reparcelación voluntaria.",
  ],
  "E6|DB-SUA|SUA 1.1": [
    "La clase de resbaladicidad se exige en residencial público, sanitario, docente, comercial, administrativo y pública concurrencia. En {{residencial vivienda}}, {{ninguna}}.",
  ],
  "E6|DB-SUA|SUA 1.3": [
    "Barrera obligatoria con desnivel mayor de {{55 cm}}. Altura: {{0,90 m}} hasta {{6 m}} de desnivel y {{1,10 m}} si es mayor.",
    "Aberturas: no pasa una esfera de {{10 cm}} en vivienda, escuelas infantiles, comercial y pública concurrencia; de {{15 cm}} en el resto.",
  ],
  "E6|DB-SUA|SUA 2.1": [
    "Altura libre: uso restringido {{2,10 m}}, resto {{2,20 m}}, umbral de puertas {{2 m}}. Salientes en fachada, a {{2,20 m}} como mínimo.",
  ],
  "E6|DB-SUA|SUA 9.1": [
    "Alojamientos accesibles en residencial público: de 5 a 50, {{1}}; de 51 a 100, {{2}}; de 101 a 150, {{4}}.",
    "Aparcamiento propio de más de {{100 m²}} en uso comercial, pública concurrencia o público: una plaza accesible por cada {{33}} o fracción.",
  ],
  "E10|DB-HS|HS 1": [
    "Pendiente mínima sin impermeabilización: teja mixta {{30 %}}; pizarra {{60 %}}.",
    "La cámara de aire ventilada sirve para {{difundir el vapor de agua}} al exterior con ventilación {{cruzada}}.",
  ],
  "E45|851/2021|art. 14": [
    "Rampa urbana: tramos de {{9 m}} como máximo en horizontal; {{10 %}} hasta 3 m y {{8 %}} hasta 9 m. Es rampa a partir del {{6 %}} de pendiente.",
  ],
  "E45|851/2021|art. 2": [
    "La orden se aplica a los espacios públicos urbanizados y sus elementos; la zona peatonal son los {{itinerarios peatonales}} y las {{áreas de estancia}}.",
    "Excepciones: de manera {{excepcional}} y justificada, y proponiendo siempre {{otras soluciones de adecuación efectiva}}.",
  ],
  "E45|851/2021|art. 35": [
    "Aparcamiento reservado en vía pública: una de cada {{40}} plazas o fracción. En línea: {{5,00 × 2,20 m}} más zona de transferencia posterior de {{3,00 m}}.",
  ],
  "E12|DB-SE-C|apdo. 3": [
    "Estudio geotécnico: lo firma {{el proyectista}}, otro técnico competente o {{el director de obra}}, con {{visado}}. Mínimo {{3}} puntos.",
    "Prospección: calicatas, {{sondeos mecánicos}}, pruebas de {{penetración}} o métodos {{geofísicos}}. El cono de Abrams, no.",
  ],
  "E37|14/2005|art. 13": [
    "Clases: Bienes de {{Interés Cultural}}, Bienes {{Inventariados}}, Bienes de {{Relevancia Local}} y los demás. Los tres primeros tienen especial protección.",
  ],
  "E37|14/2005|art. 31": [
    "Ruina de un edificio de especial protección: prevalece {{la protección}} y hay que {{repararlo y rehabilitarlo}}. Para demoler: ruina {{firme}} y autorización {{del Departamento}}.",
  ],
  "E15|61/2013|art. 10": [
    "Trasteros vinculados: útil entre {{2}} y {{15 m²}}, contando lo que pasa de {{1,5 m}} de altura. Garaje: mínimo {{10,81 m²}}; vinculado, máximo {{14 m²}}.",
    "Máximo útil de vivienda de protección oficial: {{90 m²}}; familias numerosas, {{120 m²}}.",
  ],
  "E26|108/2014|art. 4": [
    "El informe evalúa tres cosas: estado {{general}} del edificio, {{accesibilidad}} y eficiencia energética. No las condiciones de {{habitabilidad}} de las viviendas.",
    "No busca con precisión el {{origen}} de las patologías: es un {{prediagnóstico}}. Si no se accede a todo, se {{refleja en el informe}}.",
  ],
  "E26|108/2014|art. 8": [
    "Calificación: apto, apto con {{deficiencias leves}}, no apto {{provisionalmente}} o no apto.",
    "«No apto provisionalmente»: deficiencias {{graves}} con plazo improrrogable de subsanación inferior a {{un año}}.",
  ],
  "G9|5/2018|art. 30": [
    "Pedir información pública: no hay que {{motivar}} la solicitud, ni invocar la ley, ni acreditar {{interés}}. Puede cualquier persona, física o {{jurídica}}.",
  ],
  "E28|7/2015|art. 36": [
    "Suelo rural: el terreno, por {{capitalización de la renta}} anual real o potencial, la que sea {{superior}}. Las construcciones, por {{coste de reposición}} según estado y antigüedad.",
  ],
  "E28|7/2015|art. 37": [
    "Suelo urbanizado con edificación legal: el valor {{superior}} entre {{comparación}} (suelo y edificio juntos) y {{residual}} (solo el suelo).",
    "En reforma o renovación de la urbanización, el residual usa la ordenación en su situación de {{origen}}.",
  ],
  "E28|7/2015|art. 53": [
    "El superficiario construye en la rasante, el {{vuelo}} y el {{subsuelo}} de finca ajena, con propiedad {{temporal}} de lo construido. Lo constituye {{el propietario del suelo}}, público o privado.",
  ],
  "E53|NUG|art. 28": [
    "Claves de uso: 1 {{permitido}}, 2 {{necesario}}, 3 {{tolerado}}, 4 {{prohibido}}. Los tolerados, hasta el {{25 %}} de la superficie construida.",
    "Apuestas, bingos y casinos: a {{400 m}} de centros educativos, culturales, deportivos y recreativos, y entre sí. Actividad consolidada: existía antes del {{23-11-1984}}.",
  ],
  "E53|NUG|art. 31": [
    "En las dotaciones, el garaje solo cabe en {{sótano bajo la edificación}} y {{no}} se exige número de plazas.",
    "Imposibilidad técnica: hacen falta más de {{dos}} plantas de sótano para dar hasta {{2}} plazas por vivienda y {{2}} por cada {{100 m²}} de otros usos.",
  ],
  "E53|NUG|arts. 3, 6 y 7": [
    "Informe técnico y acuerdo plenario sobre la revisión si: {{200.000}} habitantes «de derecho»; licencia al {{75 %}} de las nuevas viviendas del {{urbanizable}}; o {{75 %}} ocupado de su suelo comercial y de actividad económica.",
  ],
  "E53|NUG|arts. 4 y 5": [
    "Prevalecen las Normas Urbanísticas Generales y Particulares y los Planos de Propuesta. En aprovechamientos y cesiones: lo más {{extensivo}} para cesiones y cargas y lo más {{restrictivo}} para aprovechamientos privativos.",
  ],
  "E53|NUG|arts. 42, 54 y 62": [
    "Urbano consolidado: «{{Z.}}», «Z.O.» y «Z.O.R.». No consolidado: «{{Z.N.}}» y «Z.N.O.».",
    "No urbanizable: supuestos 1 a {{3}}, de {{protección}}; 4 y 5, de {{preservación}}.",
  ],
  "E56|OGE|art. 11": [
    "Trastero sobre la altura: local no habitable con {{ventilación}} pero sin {{iluminación natural}} ni acceso a terrazas.",
    "La cubierta y los trasteros caben bajo planos con pendiente del {{40 %}} desde el {{vuelo máximo}}, y hasta {{3 m}} sobre la altura del edificio.",
  ],
  "E57|OHA|arts. 8-15": [
    "Autoservicios y supermercados: sala de ventas mínima de {{400 m²}}. Frutas y verduras expuestas fuera, a más de {{80 cm}} del suelo.",
    "Grifo del lavamanos: pedal u otro dispositivo no manual; accionado con el {{codo}}, {{no}} vale.",
  ],
  "E59|SUDS|marco regulatorio": [
    "Directiva 2006/7/CE: aguas de {{baño}}. Directiva 2006/118/CE: contaminación de {{acuíferos}}. Directiva 91/271/CEE: {{aguas residuales urbanas}}.",
    "Las nuevas urbanizaciones {{deberán}} introducir drenaje sostenible: RD {{638/2016}}, art. 126 ter.7 del reglamento.",
  ],
  "G12|ETEyCC 2030|objetivos": [
    "Objetivo de Pamplona a 2030: {{64 %}} menos de emisiones respecto a {{2005}}. Escenario tendencial: solo {{28 %}} menos.",
    "Marco europeo 2030: {{55 %}} menos de emisiones que en 1990 y {{32 %}} de renovables. Pamplona: {{37 %}} de renovables.",
  ],
  "E1|38/1999|art. 13": [
    "Grupo a) (administrativo, sanitario, religioso, residencial, {{docente}} y cultural): proyectista y director de obra, {{arquitecto}}; director de la ejecución, {{arquitecto técnico}}. Grupo b), con el industrial: ingeniero, ingeniero técnico o arquitecto.",
    "{{Director de obra}}: verifica el replanteo y la adecuación de cimentación y estructura al terreno; modifica el proyecto a requerimiento o con conformidad del promotor. {{Director de la ejecución}}: verifica la recepción de productos ordenando ensayos.",
  ],
  "E1|38/1999|art. 17": [
    "Desde la recepción sin reservas: {{10 años}} por vicios estructurales; {{3 años}} por {{habitabilidad}}; {{1 año}} por acabados, y ahí solo responde {{el constructor}}.",
    "Responsabilidad {{personal e individualizada}}; {{solidaria}} si no se puede precisar la causa. {{El promotor}} responde solidariamente en todo caso.",
    "Quien acepta dirigir una obra que no ha proyectado {{asume}} las deficiencias {{del proyecto}}.",
  ],
  "E1|38/1999|art. 18": [
    "La {{acción}} por daños materiales {{prescribe}} a los {{dos años}} desde que se {{producen}} los daños, sin perjuicio de las acciones por incumplimiento contractual.",
    "La acción de {{repetición}} entre agentes, o de los aseguradores contra ellos, prescribe a los {{dos años}} desde la {{firmeza}} de la resolución judicial condenatoria o desde la indemnización extrajudicial.",
  ],
  "E1|38/1999|art. 19": [
    "Tomador del seguro: por acabados (un año), {{el constructor}}; trienal y decenal, {{el promotor}}. Capital mínimo: {{5 %}}, {{30 %}} y {{100 %}} del coste final de ejecución con honorarios.",
    "Salvo pacto no cubre daños {{corporales}}, inmuebles {{contiguos}}, bienes {{muebles}} ni obras posteriores a {{la recepción}}.",
  ],
  "E1|38/1999|art. 3": [
    "{{Funcionalidad}}: utilización, accesibilidad, telecomunicaciones y servicios postales. {{Seguridad}}: estructural, incendio y utilización. {{Habitabilidad}}: higiene, salud y medio ambiente; ruido; ahorro de energía y aislamiento térmico; otros aspectos funcionales.",
  ],
  "E29|1/2017|art. 14": [
    "La Comisión de Ordenación del Territorio {{informa}} (no aprueba) la Estrategia Territorial, los Planes de Ordenación Territorial y los Planes y Proyectos {{Sectoriales}} de Incidencia Supramunicipal.",
  ],
  "E29|1/2017|art. 25": [
    "Convenio de {{gestión}}: regula la ejecución sin alterar el planeamiento; lo aprueba la Administración actuante tras ≥ {{20 días hábiles}} desde el BON. Si pacta modificar el plan, es convenio {{sobre planeamiento}}: Ayuntamiento, ≥ {{20 días}}.",
  ],
  "E29|1/2017|art. 29": [
    "Vinculantes sobre el territorio: aplicación {{directa e inmediata}} y prevalecen sobre el plan local.",
    "Vinculantes para la planificación: {{sin}} aplicación directa; obligan al {{elaborar, aprobar y modificar}} el planeamiento.",
  ],
  "E29|1/2017|art. 42": [
    "Declara la incidencia supramunicipal {{el Gobierno de Navarra}}, si lo estima conveniente. El titular del Departamento solo {{eleva la propuesta}}, con informe previo de {{la Comisión de Ordenación del Territorio}}.",
  ],
  "E29|1/2017|art. 64": [
    "El catálogo {{podrá}} incluirlo el Plan General Municipal o, en su caso, el {{Plan Especial}}. No es {{obligatorio}}, y puede ir en documento separado.",
  ],
  "E29|1/2017|art. 65": [
    "Las ordenanzas de edificación y urbanización se aprueban según la Ley Foral de {{Administración Local}} (LF {{6/1990}}), no como los planes {{parciales}} ni los estudios de detalle.",
  ],
  "E29|1/2017|art. 72": [
    "Plan de iniciativa particular: {{dos meses}} para resolver la aprobación inicial desde la documentación completa; si no contestan, se entiende {{aprobado inicialmente}}.",
  ],
  "E29|1/2017|art. 77": [
    "Cualquier modificación de determinaciones en {{suelo urbano}} (subir la edificabilidad de un solar, mover un espacio libre local, cambiar usos) se tramita mediante {{plan especial de actuación urbana}}.",
  ],
  "E29|1/2017|art. 82": [
    "Fuera de ordenación {{no}} se puede: consolidar en general, aumentar volumen, modernizar ni subir el {{valor de expropiación}}.",
    "Sí se puede: reparaciones por {{seguridad e higiene}}, consolidaciones {{necesarias y parciales}} y lo que exija {{la normativa}} para usar el edificio.",
  ],
  "E27|23/2011|art. 5": [
    "Quien ejecuta la obra presenta el plan de residuos {{a la propiedad}}; lo aprueba {{la dirección facultativa}} y lo acepta la propiedad: pasa a ser {{contractual}}.",
    "Separar a partir de: hormigón {{80 t}}, cerámicos {{40 t}}, metal {{2 t}}, madera {{1 t}}, vidrio {{1 t}}, plástico y papel {{0,5 t}}.",
  ],
  "E27|23/2011|art. 6": [
    "Fianza del productor: {{11 €/t}} o {{17 €/m³}}, mínimo {{1.000 €}} y máximo {{3 %}} del presupuesto.",
    "No la deposita si contrata a un {{constructor-poseedor inscrito}}. Fianza de inscripción: {{1.000 €}} para escasa entidad y {{50.000 €}} para el resto.",
  ],
  "E18|142/2004|anexo II, art. 3": [
    "Se exime por Resolución del {{Director General}}, tanto del anexo {{I}} como del {{II}}: imposibilidad o {{desproporcionada dificultad}}, centro histórico o diseño {{bioclimático}}.",
    "La incompatibilidad con el {{planeamiento}} no es motivo de exención.",
  ],
  "E18|142/2004|art. 9": [
    "Cédula clase A: certificado de {{final de obra}} visado y licencia de {{primera utilización}}.",
    "Clase B: título, antigüedad y declaración jurada de no haber hecho obras que alteren la habitabilidad desde el {{1-7-1985}}. No se pide licencia de {{primera utilización}}.",
  ],
  "E19|142/2004|anexo II, art. 11": [
    "Vivienda nueva: útil mínimo {{30 m²}}, con sala de estar, {{dormitorio}}, {{baño}} y cocina. El garaje {{no}} es obligatorio.",
  ],
  "E19|142/2004|anexo II, art. 14": [
    "Cocina: mínimo {{5 m²}} con un dormitorio y {{7 m²}} en el resto; cabe un rectángulo de {{3 × 1,60 m}} o un cuadrado de {{2,20 m}}.",
    "No es paso obligado, salvo a despensa, {{oficio}} o {{tendedero}}, ni da acceso directo a {{dormitorio}} o {{aseo}}.",
  ],
  "E19|142/2004|anexo II, art. 16": [
    "Dotación: hasta {{3 dormitorios}}, {{1 baño}}; {{4}} o más, {{1 baño}} + {{1 aseo}}. Si todos los dormitorios tienen baño privativo, basta un cuarto inodoro con acceso desde la circulación.",
  ],
  "E19|142/2004|anexo II, art. 21": [
    "Construida: perímetro {{exterior}} de fachadas y ejes de medianeras + {{50 %}} de terrazas y balcones privativos + {{100 %}} de miradores y tendederos cerrados + parte proporcional de elementos comunes. Útil: se descuenta lo de altura libre < {{1,50 m}}.",
  ],
  "E19|142/2004|anexo II, art. 3": [
    "Reforma parcial de vivienda: anexo {{I}}, siempre y entero, más lo del anexo {{II}} que sea {{compatible}} con la intervención.",
  ],
  "E19|142/2004|anexo II, art. 7": [
    "Patio interior o de parcela: cilindro de ø {{3 m}} y {{0,25}} H; superficie de {{12 m²}} y H²/10; luces rectas de {{3 m}}. Patio de manzana: espacio exterior si cabe un cilindro de {{12 m}}.",
  ],
  "E10|DB-HS|HS 3": [
    "Ventilación: viviendas, {{híbrida o mecánica}} (nunca natural como sistema general); garajes, {{natural o mecánica}} (nunca híbrida); trasteros, {{cualquiera de las tres}}.",
    "Caudal por m² útil: trasteros {{0,7 l/s}}; almacenes de residuos {{10 l/s}}.",
  ],
  "E10|DB-HS|HS 4": [
    "Presión en el punto de consumo: máximo {{500 kPa}}; mínimo {{100 kPa}} en grifos y {{150 kPa}} en fluxores y calentadores.",
    "Prohibidos los tubos de {{aluminio}} y los que lleven {{plomo}}. Agua potable: tubería {{verde oscuro}} o {{azul}}.",
  ],
  "E30|1/2017|art. 90": [
    "Clases: urbano, {{urbanizable}} y {{no urbanizable}}. Sin planeamiento, lo que no es urbano es {{no urbanizable}}.",
    "Es urbano si está en malla urbana y urbanizado, con servicios o edificado en {{2/3}} del espacio apto. No consolidado: necesita {{renovación o reforma}} de la urbanización.",
  ],
  "G6|39/2015|art. 24": [
    "A {{solicitud}}, el silencio es {{estimatorio}} salvo norma con rango de ley, de la UE o de Derecho internacional. Es {{desestimatorio}} en petición, dominio o servicio público, medio ambiente, responsabilidad patrimonial, impugnación y revisión de oficio.",
  ],
  "G6|39/2015|art. 40": [
    "La notificación se {{cursa}} en {{diez días}} desde que se dicta el acto. Para cumplir el plazo máximo de resolver basta el {{texto íntegro}} más el {{intento}} de notificación debidamente acreditado (40.4).",
  ],
  "E31|1/2017|art. 134": [
    "{{Proyecto de urbanización}}: proyecto de obras sin determinaciones de ordenación; se tramita como Estudio de Detalle. Obras antes de aprobar la gestión: fianza del {{20 %}} y conformidad de los propietarios. Urbano consolidado: {{proyecto de obras ordinarias}}.",
  ],
  "E31|1/2017|art. 135": [
    "{{Proyecto de urbanización}}: proyecto de obras sin determinaciones de ordenación; se tramita como Estudio de Detalle. Obras antes de aprobar la gestión: fianza del {{20 %}} y conformidad de los propietarios. Urbano consolidado: {{proyecto de obras ordinarias}}.",
  ],
  "E31|1/2017|art. 165": [
    "Junta de Compensación: naturaleza {{administrativa}} y personalidad jurídica; cargos del órgano rector, solo personas {{físicas}}; un representante de la Administración actuante, {{en todo caso}}; contra sus acuerdos, {{alzada}} ante la Administración actuante.",
  ],
  "E55|PEPRI|art. 89": [
    "Casco Antiguo, hostelería prohibida: grupos {{1.2}} (bares), {{2}} y {{3}}. Tolerados: 0.1, 0.2 y {{1.1}} (cafeterías y restaurantes).",
    "Los prohibidos que ya existen pueden reformarse sin aumentar el aforo más del {{25 %}} ni la superficie de público.",
  ],
  "E55|PEPRI|arts. 56, 57, 59 y 66": [
    "Casco Antiguo, obra nueva: altura máxima {{PB+4}}; planta baja con altura libre entre {{3}} y {{3,50 m}} y suelo hasta {{15 cm}} sobre la rasante.",
    "La altura de cornisa llega a la línea {{inferior}} del alero y se mide en {{el punto medio}} de la fachada.",
  ],
  "E55|PEPRI|arts. 87 y 88": [
    "Casco Antiguo: apartamentos turísticos {{prohibidos}}; albergues del Camino en planta baja, {{tolerados}}. Entre oficinas bancarias, {{100 m}}.",
    "En la medición de superficies no cuentan zonas de menos de {{1,50 m}} de altura.",
  ],
  "G5|40/2015|art. 140": [
    "Colaboración: actuar con las demás Administraciones para lograr fines {{comunes}}. Coherencia entre varias Administraciones: principio de {{coordinación}}.",
    "Relaciones con entidades locales, en lo no previsto: legislación básica de {{régimen local}}.",
  ],
  "G5|40/2015|art. 23": [
    "No abstenerse {{no}} invalida necesariamente el acto, pero da lugar a {{responsabilidad}}.",
    "Es motivo de abstención compartir {{despacho profesional}} con asesores o representantes. Afinidad: hasta {{segundo}} grado; consanguinidad: hasta {{cuarto}}.",
  ],
  "E13|10/2010|art. 17": [
    "No se accede a vivienda protegida siendo titular de otra vivienda o {{parte alícuota}}, salvo que concurran {{conjuntamente}} inadecuación y ofrecimiento al Gobierno de Navarra, al Ayuntamiento o a sus sociedades instrumentales.",
  ],
  "E13|10/2010|art. 25": [
    "Se adjudica solo a inscritos en el {{censo}}. Propiedad: reservas y {{baremo}}. Alquiler: reservas especiales por {{baremo}} y reservas generales por {{sorteo}} telemático ante notario.",
  ],
  "E13|10/2010|art. 26": [
    "En propiedad: discapacidad {{6 %}} (dentro, {{4 %}} motriz grave si salen {{dos}} viviendas o más); familias numerosas, víctimas de terrorismo y de violencia de género, {{3 %}} cada una.",
    "La reserva de integración social ({{5 %}}) solo existe en {{arrendamiento}}, no en propiedad.",
  ],
  "E3|DB-SI|SI 3.2": [
    "Densidad de ocupación (m²/persona): plantas de vivienda {{20}}; oficinas {{10}}; espectadores {{de pie 0,25}}; sentados sin asiento definido y discotecas {{0,5}}; público de pie en bares {{1}}; archivos y almacenes {{40}}.",
  ],
  "E3|DB-SI|SI 3.5": [
    "Evacuación {{descendente}} en Residencial Vivienda, Administrativo y Docente: {{no protegida}} si h ≤ {{14 m}}; {{protegida}} si h ≤ {{28 m}}; por encima de {{28 m}}, {{especialmente protegida}}.",
    "Comercial, Pública concurrencia y Hospitalario (zonas sin hospitalización): no protegida si h ≤ {{10 m}}; protegida si h ≤ {{20 m}}. En hospitalización o tratamiento intensivo: no protegida nunca; protegida si h ≤ {{14 m}}.",
    "{{Aparcamiento}}: escalera {{especialmente protegida}} siempre, ascendente o descendente. Ascendente en otros usos: no protegida hasta {{2,80 m}}; entre {{2,80}} y {{6,00 m}} solo si sirve a ≤ {{100 personas}}; protegida, en todo caso.",
  ],
  "E3|DB-SI|SI 4.1": [
    "{{Pública concurrencia}}: {{detección}} si la superficie construida excede de {{1.000 m²}}; {{alarma}} si la {{ocupación}} excede de {{500 personas}}, apta para megafonía; BIE si la superficie excede de {{500 m²}}.",
    "La {{detección}} con más de {{1.000 m²}} es exclusiva de Pública concurrencia. En Comercial, Administrativo y Docente, más de {{1.000 m²}} es la {{alarma}} y la detección pide más de {{2.000 m²}}.",
    "{{Columna seca}} si h > {{24 m}}; {{ascensor de emergencia}} si h > {{28 m}}; detección y alarma en Residencial Vivienda si h > {{50 m}}; extinción automática si h > {{80 m}}.",
  ],
  "E35|1/2017|art. 194": [
    "Licencia urbanística: plazo de {{dos meses}} desde la documentación completa; silencio {{positivo}}, salvo norma básica y nunca contra {{la ley o el planeamiento}}.",
    "No se pide título de {{propiedad del terreno}}. Primera ocupación: certificado {{del director de obra}}.",
  ],
  "E12|DB-SE-C|apdo. 5": [
    "Cimentación profunda: extremo inferior a más de {{8 veces}} su diámetro o ancho. Pilotes: {{prefabricados hincados}} y {{hormigonados in situ}}.",
  ],
  "E25|1627/1997|art. 13": [
    "Libro de incidencias: lo facilita {{el Colegio}} del técnico que aprobó el plan; en obra pública, {{la Oficina de Supervisión de Proyectos}}.",
    "Tiene hojas por {{duplicado}} y lo guarda {{el coordinador}} en la obra.",
  ],
  "E25|1627/1997|art. 4": [
    "Estudio de seguridad obligatorio: contrata de {{75 millones de pesetas}} o más; más de {{30 días}} con más de {{20 trabajadores}} a la vez; más de {{500 días}} de trabajo; o túneles, galerías, conducciones y presas.",
    "Si no se cumple nada de eso: {{estudio básico}}.",
  ],
  "E37|14/2005|art. 36": [
    "Intervenir en un Bien de Interés Cultural o su entorno: autorización de {{Cultura}}, que pide {{la entidad local}}. Plazo {{dos meses}}; silencio {{negativo}}.",
    "En Conjuntos Históricos no hace falta si se desarrolla el {{Plan Especial}} aprobado y no afecta a {{Monumentos}} ni a su entorno.",
  ],
  "E37|14/2005|art. 37": [
    "Plan Especial de Protección: informe de Cultura en {{tres meses}}; si no llega, se entiende {{favorable}}.",
    "Hasta que se apruebe: ni {{alineaciones}} nuevas, ni alteraciones de edificabilidad, ni {{parcelaciones}} ni agregaciones.",
  ],
  "E52|Historia|ciudad medieval": [
    "Tres núcleos enfrentados: la {{Navarrería}}, el burgo de {{San Cernin}} y la población de {{San Nicolás}}. Apéndices: San Miguel y la {{Judería}}.",
    "Privilegio de la Unión: {{Carlos III el Noble}}, {{8 de septiembre de 1423}}. Un solo ayuntamiento.",
  ],
  "E52|PGM|Anexo VI cap. 2": [
    "Principios del plan de 1984: aceptar {{la ciudad existente}}, defender {{los recursos naturales}} e incorporar {{nuevas áreas}}.",
    "Llegaron desde fuera del plan: la {{UPNA}}, el polígono Comarca I y {{Mendillorri}}.",
  ],
  "E57|OHA|arts. 42 y 44": [
    "Hostelería, mínimo: zona de público, {{almacén de alimentos}}, {{aseos}} para el público y {{vestuario o taquillas}}. La cocina {{no}} es mínima general.",
    "Grupos {{C y D}} con más de {{100 m²}} de uso público: cocina de al menos el {{10 %}} del {{local}}.",
  ],
  "E58|Plan de Accesibilidad|contenido": [
    "Plan de accesibilidad 2022-2026: lo aprobó {{la Junta de Gobierno Local}} en diciembre de {{2023}}. Tiene {{65}} propuestas, una línea 0 transversal y {{cinco}} líneas.",
  ],
  "E58|Plan de Ciclabilidad|red": [
    "Red ciclista: {{124,4 km}} = {{41,8}} de conexión metropolitana (11 itinerarios) + {{82,6}} de proximidad (13 zonas). De nueva creación: {{64,3 km}}.",
    "El resto de calles es la red de {{cobertura}}, compartida a {{30 km/h}}.",
  ],
  "E58|PMUSCP|objetivos": [
    "Reparto modal objetivo: {{20}} transporte colectivo / {{30}} coche / {{50}} no motorizado. Lo elaboran la {{Mancomunidad}}, el Gobierno de Navarra y {{18}} ayuntamientos.",
    "Pirámide: {{peatón}}, bicicleta, {{transporte público}} y, de forma subsidiaria, coche.",
  ],
  "E59|Saneamiento|redes separativas": [
    "Plan Municipal: redes separativas solo en {{nuevas urbanizaciones}} o remodelaciones de {{gran envergadura}}.",
    "Nuevos desarrollos: hay que {{justificar}} si la red es separativa o unitaria y limitar la aportación de {{pluviales}}.",
  ],
  "G12|ETEyCC 2030|diagnóstico": [
    "2005-2018: el consumo bajó un {{8,7 %}} y las emisiones un {{15,6 %}}. El transporte es el {{55 %}} de las emisiones y el {{51 %}} del consumo.",
    "Renovables: {{9,5 %}} del consumo final; de ellas, solo el {{18 %}} es local.",
  ],
  "G8|251/1993|art. 22": [
    "Situaciones: {{servicio activo}}, {{servicios especiales}}, {{excedencia}} y {{suspensión}}. La comisión de servicios {{no}} es una situación.",
  ],
  "G8|251/1993|art. 23": [
    "Pendiente de adscripción por cese o reordenación: {{servicio activo}}. En comisión de servicios: {{servicio activo}}.",
    "En entidades con personalidad propia que dependen de su Administración: {{servicios especiales}}.",
  ],
  "G8|251/1993|art. 5": [
    "Selección: convocatoria pública y {{oposición o concurso-oposición}}, según los principios de {{mérito}} y {{capacidad}}.",
  ],
  "E8|DB-HE|HE 0": [
    "Fuera de la HE 0: edificios aislados con menos de {{50 m²}} de superficie {{útil}}.",
    "La HE 0 limita el consumo de energía primaria {{no renovable}} y el {{total}}, no solo el de calefacción.",
  ],
  "E53|NUG|art. 19": [
    "VPO: al menos el {{15 %}} de la nueva capacidad residencial de los {{8 años}} siguientes, sin la de precio tasado (estructurante). Fuera de ordenación: sin obras de consolidación; demolición o expropiación en {{15 años}}.",
  ],
  "E53|NUG|art. 35": [
    "Portales, garajes, trasteros e instalaciones en planta baja {{computan}} igual que el resto de la planta; los retranqueos {{no}} se descuentan.",
    "Garajes en sótano que pasan de {{dos plazas}} por vivienda o por cada {{100 m²}} de otros usos: {{computan}}.",
  ],
  "E53|NUG|arts. 14, 51 y 56": [
    "Pormenorizadas: delimitar {{unidades de ejecución}} y los {{plazos}} para obtener sistemas generales.",
    "Estructurantes: delimitar {{zonas, sectores y áreas}}, las áreas {{de reparto}} y la forma de medir {{el aprovechamiento}} de proyecto.",
  ],
  "E53|NUG|arts. 27 y 29": [
    "Uso {{global}}: Zona, Sector o Área (estructurante). {{Pormenorizado}}: Unidad Básica o parcela. {{Detallado}}: edificaciones. Pormenorizados y detallados no pueden superar el porcentaje de los tolerados.",
  ],
  "E53|NUG|arts. 35 bis y 39 bis": [
    "Art. 39: {{110 m² construidos}} = {{4 piezas}} habitables. Art. 39 bis: {{110 m²}} de {{aprovechamiento de proyecto}} (residencial = {{1,13}} × superficie útil) = {{5 piezas}}. En ambos, máximo {{40 %}} de viviendas de dos piezas.",
  ],
  "E53|NUG|arts. 80-85": [
    "Ascensor en edificio existente: esta sección no rige en el {{Casco Antiguo}} ni en catalogados de grado {{1 y 2}}. Ampliación compensatoria: hasta {{cinco veces}} la superficie útil afectada.",
    "Si vuela sobre espacio público: {{Estudio de Detalle}}. Si lo ocupa: {{Plan Especial}}.",
  ],
  "E55|PEPRI|arts. 35-37": [
    "Edificios inadecuados: están {{integrados en la ordenación}} mientras subsistan y no se intervenga en ellos; no están {{fuera de ordenación}}.",
    "En los que sí están fuera de ordenación: obras de {{conservación}}, si no hay intervención pública prevista en menos de {{un año}}.",
  ],
  "E56|OGE|arts. 99-102": [
    "Local comercial: zona de venta mínima {{10 m²}}. Entreplanta: hasta el {{50 %}} del local, contando {{la escalera}}, con {{2,20 m}} libres arriba y abajo.",
    "Sótano: escaleras o aberturas del {{15 %}} de la planta. Galería: ancho del {{7 %}} de su longitud, mínimo {{4 m}}.",
  ],
  "G7|39/2015|art. 121": [
    "{{Alzada}}: contra actos que {{no}} ponen fin a la vía administrativa, la resuelve el {{superior jerárquico}} (se presenta ante él o ante el que dictó el acto: 121.2). {{Reposición}}: {{potestativa}}, contra los que {{sí}} la ponen, ante el {{mismo}} órgano que los dictó.",
  ],
  "G7|39/2015|art. 124": [
    "Contra acto {{expreso}}, alzada y reposición se interponen en {{un mes}}. Plazo para resolver: alzada, {{tres meses}}; reposición, {{un mes}}. Si el acto no es expreso, en cualquier momento tras el silencio.",
  ],
  "G7|39/2015|art. 69": [
    "{{Declaración responsable}}: el interesado manifiesta que {{cumple}} los requisitos, {{dispone}} de la documentación, la {{pondrá}} a disposición y {{mantendrá}} el cumplimiento. Con ella o con la comunicación se actúa {{desde el día de su presentación}}.",
  ],
  "E2|314/2006|art. 10": [
    "Seis exigencias básicas: {{SE}}, {{SI}}, {{SUA}}, {{HS}}, {{HR}} y {{HE}}. SE 1: {{resistencia y estabilidad}}. SE 2: {{aptitud al servicio}}.",
  ],
  "E2|314/2006|art. 5": [
    "Las exigencias se justifican con los documentos básicos o con {{soluciones alternativas}}: las adopta {{el proyectista o el director de obra}}, con conformidad previa {{del promotor}}.",
    "Responsables de aplicar el CTE: {{todos los agentes}} de la edificación.",
  ],
  "E47|2/2018|art. 2": [
    "Los criterios sociales y medioambientales van de manera {{transversal}} y {{preceptiva}} si guardan relación con {{el objeto del contrato}}.",
    "Principios: igualdad de trato, no discriminación, {{reconocimiento mutuo}}, proporcionalidad, {{transparencia}} e {{integridad}}.",
  ],
  "E47|2/2018|art. 31": [
    "Concesión de obras: mismo objeto que el de {{obras}}, pero se cobra con {{el derecho a explotar}} la obra, solo o con un {{precio}}. El concesionario asume el riesgo {{operacional}}.",
  ],
  "E47|2/2018|art. 45": [
    "Servicios y suministros: máximo {{5 años}} con prórrogas. Concesión de obras: {{30 años}}, salvo circunstancias excepcionales, y {{sin}} prórroga.",
  ],
  "E10|DB-HS|HS 5": [
    "El cierre hidráulico va lo más {{cerca}} posible del desagüe del aparato. Bote sifónico a bajante: máximo {{2,00 m}}.",
    "Pendiente mínima: colector colgado {{1 %}}, enterrado {{2 %}}.",
  ],
  "E48|2/2018|art. 50": [
    "Mesa obligatoria: servicios y suministros de más de {{60.000 €}}, obras de más de {{200.000 €}} y {{concesiones}} siempre. No es solo para procedimientos {{abiertos}}.",
  ],
  "E48|2/2018|art. 79": [
    "Concurso de proyectos: jurado solo de {{personas físicas}} {{independientes}} de los participantes. Puede ser abierto o {{restringido}}.",
    "El contrato al ganador puede ir por {{negociado sin convocatoria}} si es continuidad y {{estaba previsto}}.",
  ],
  "E54|NG|arts. 20 y 26-30": [
    "Grado 1: se mantienen los huecos de {{fachada}}; solo cabe {{recuperación tipológica}}; vaciado {{prohibido}}.",
    "Grado 2: reestructuración parcial {{autorizable}}; total, {{prohibida}}.",
  ],
  "E55|PEPRI|arts. 58, 61 y 62": [
    "Casco Antiguo: áticos {{prohibidos}}; los que ya existen son elementos {{inadecuados}}. Vivienda bajo cubierta: solo vinculada al {{piso inmediatamente inferior}}, sin acceso desde {{la escalera común}}.",
    "Bajo cubierta, altura interior máxima en la cumbrera: {{4,50 m}}. No cuenta como planta {{de piso}}.",
  ],
  "E55|PEPRI|arts. 90 y 93": [
    "Vivienda exterior: al menos una habitación de {{uso común}} a vía pública o {{patio de manzana}}. Frente mínimo a patio de manzana: {{6 m}}; con más de {{5 m}}, dos huecos.",
    "Hueco para ventilar alcobas y cocinas integradas: {{2 m}} de alto por {{1,25 m}} de ancho.",
  ],
  "E56|OGE|art. 16": [
    "Patio cerrado al que dan cocinas y no dormitorios: círculo de {{0,20 H}} y superficie de {{H²/10}}.",
    "No es patio abierto el retranqueo de hasta {{1,50 m}} sin {{huecos}} laterales. Al medir la altura no cuentan escalera, {{ascensor}} ni depósitos.",
  ],
  "E56|OGE|art. 204 bis": [
    "Instalación visible en fachada: saliente máximo {{15 cm}} y acometida {{única}} por vivienda y servicio.",
    "De interés municipal: telecomunicaciones por {{cable}}, energía {{solar}} y {{gas natural}}.",
  ],
  "E56|OGE|arts. 107 y 108 bis": [
    "Oficinas: local mínimo {{10 m²}} y dependencia con uso permanente {{6 m²}}. En sótano: solo el {{primero}}, unido al local de arriba y con ventilación {{artificial}}.",
    "Oficina loft: {{40 m²}} construidos; zona común de {{9 m²}} con frente mínimo de {{2,5 m}}.",
  ],
  "E56|OGE|arts. 149, 150 y 155": [
    "Garaje de 40 a 100 plazas: {{dos}} accesos de peatones y {{un}} aseo. Más de 100 plazas: {{dos}} accesos de vehículos, balizados en sentido {{único}}.",
    "Área de recepción: dentro de {{la parcela}}, para {{dos}} vehículos como mínimo.",
  ],
  "E56|OGE|arts. 35, 37 y 41": [
    "Entre bloques: {{un cuarto}} de la altura del más alto, mínimo {{4 m}}. Ancho máximo: {{20 m}} sin patios cerrados y {{30 m}} con patios.",
    "Bajo rasante solo garajes, {{servicios auxiliares}} y {{almacenamiento}}.",
  ],
  "E57|OHS|arts. 15 y 21": [
    "Centros deportivos: dependencias de actividad, aseos, {{vestuarios y duchas}} y {{almacén de limpieza}}. No hace falta {{lavandería}}.",
  ],
  "E57|OHS|arts. 9 y 12": [
    "Centros docentes: desinsectación {{una vez al año}}; desratización, {{cuando el titular lo considere necesario}}. Mínimo {{dos}} inodoros y un lavabo.",
    "Ventilación en enseñanza obligatoria: necesariamente {{natural}}; el aire se renueva en {{cinco minutos}} como máximo.",
  ],
  "E59|SUDS|pilares y tipos": [
    "Cuatro pilares del drenaje sostenible: {{cantidad}}, {{calidad}}, {{biodiversidad}} y {{utilidad ciudadana}}. Tipos: {{doce}}.",
  ],
  "E8|DB-HE|HE 4": [
    "Renovables para agua caliente: {{70 %}}, que baja al {{60 %}} si la demanda es menor de {{5.000 l/d}}. Edificio existente: a partir de {{100 l/d}} si se reforma.",
  ],
  "E8|DB-HE|HE 5": [
    "HE 5: edificio nuevo de más de {{1.000 m²}} construidos, ampliación de más de {{1.000 m²}} y reforma íntegra o cambio de uso en edificios de más de {{1.000 m²}}.",
  ],
  "E54|NG|art. 8": [
    "Vaciado: derribar más del {{50 %}} de la superficie interior manteniendo {{las fachadas}}. Prohibido en grados {{1 y 2}}; autorizable en el {{3}}.",
    "Reedificación: sustituir con volumen {{similar}}. Recuperación tipológica: restituir la {{traza u organización espacial}} perdida.",
  ],
  "E54|NG|arts. 7 y 43": [
    "En catalogados, la licencia de lo autorizable depende de la {{consulta previa}}. Aprobada, exime de la {{memoria de protección}}.",
    "Patrimonio natural: consulta previa preceptiva en obras de iniciativa {{no municipal}} que afecten a grado {{1}}.",
  ],
  "E55|PEPRI|art. 64": [
    "Casco Antiguo, balcón: vuelo de {{1/10}} de la calle, máximo {{0,60 m}}. Cerramiento hasta {{1,20 m}}.",
    "Cuerpo volado: volumen {{habitable cerrado}}; en general solo se permiten {{los miradores}}.",
  ],
  "E55|PEPRI|arts. 38 y 39": [
    "Declarar la ruina de un edificio protegido {{no}} permite demolerlo sin {{autorización}}.",
    "Derribo ilegal: pueden obligar a reconstruir a {{la propiedad}} y a {{quien lo ejecutó}}.",
  ],
  "E56|OGE|art. 9": [
    "Vuelo máximo de balcones y miradores: {{0,80 m}} en calles de menos de {{15 m}} y {{1,00 m}} en las más anchas. Desde la planta {{primera}}.",
    "Elementos salientes: {{no}} habitables (zócalos, aleros…). Cuerpos salientes: {{habitables}}.",
  ],
  "E54|NG|art. 42": [
    "Informe de Cultura en zonas declaradas de interés cultural: {{preceptivo}} y en {{dos meses}}. Para destruir restos: resolución del {{Director General de Cultura}}.",
    "En zanjas solo se aplica si, a la vez, hay {{indicios concluyentes}}, anchura de más de {{1 m}} y longitud mayor que {{una manzana}}.",
  ],
};
