/**
 * Ruta al Cargo 360 - datos de DEMOSTRACION.
 *
 * Las entidades y los cargos corresponden a la estructura real del Estado
 * colombiano, pero las convocatorias, fechas, vacantes y el banco de preguntas
 * son material de demostracion elaborado para el prototipo. No reproducen
 * pruebas reales ni deben presentarse como tales.
 */

export type CompetenciaSeed = {
  clave: string;
  nombre: string;
  peso: number;
};

export type PreguntaSeed = {
  uso: "diagnostico" | "simulacro" | "ambos";
  competencia: string;
  enunciado: string;
  opciones: { id: string; texto: string }[];
  respuesta: string;
  explicacion: string;
  dificultad: "baja" | "media" | "alta";
};

export type CargoSeed = {
  slug: string;
  nombre: string;
  grado: string;
  salarioCOP: number;
  vacantes: number;
  perfil: string;
  competencias: CompetenciaSeed[];
  preguntas: PreguntaSeed[];
};

export type ConvocatoriaSeed = {
  slug: string;
  nombre: string;
  estado: string;
  descripcion: string;
  fechaCierre: string;
  vacantes: number;
  cargos: CargoSeed[];
};

export type EntidadSeed = {
  slug: string;
  nombre: string;
  sector: string;
  descripcion: string;
  convocatorias: ConvocatoriaSeed[];
};

const COMPETENCIAS_JUEZ: CompetenciaSeed[] = [
  { clave: "conocimientos", nombre: "Conocimientos juridicos generales", peso: 0.35 },
  { clave: "razonamiento", nombre: "Razonamiento juridico y argumentacion", peso: 0.25 },
  { clave: "procesal", nombre: "Derecho procesal y direccion del proceso", peso: 0.2 },
  { clave: "etica", nombre: "Etica judicial y regimen disciplinario", peso: 0.1 },
  { clave: "gestion", nombre: "Gestion judicial y competencias digitales", peso: 0.1 },
];

const PREGUNTAS_JUEZ: PreguntaSeed[] = [
  // --- Conocimientos juridicos generales -----------------------------------
  {
    uso: "ambos",
    competencia: "conocimientos",
    enunciado:
      "La accion de tutela procede como mecanismo transitorio para evitar un perjuicio irremediable. Cual es la consecuencia procesal de esa modalidad?",
    opciones: [
      { id: "a", texto: "La proteccion es definitiva y agota el asunto." },
      { id: "b", texto: "El amparo rige hasta que la autoridad judicial competente decida de fondo." },
      { id: "c", texto: "El juez de tutela asume la competencia del proceso ordinario." },
      { id: "d", texto: "Se suspende indefinidamente el proceso ordinario en curso." },
    ],
    respuesta: "b",
    explicacion:
      "Como mecanismo transitorio, la tutela protege el derecho de forma temporal mientras la jurisdiccion competente resuelve el fondo. No sustituye el medio ordinario ni desplaza la competencia.",
    dificultad: "media",
  },
  {
    uso: "ambos",
    competencia: "conocimientos",
    enunciado:
      "En materia de derechos fundamentales, que exige el principio de progresividad respecto de los derechos economicos, sociales y culturales?",
    opciones: [
      { id: "a", texto: "Que el Estado los garantice de forma inmediata y plena." },
      { id: "b", texto: "Que el Estado avance gradualmente y no adopte medidas regresivas injustificadas." },
      { id: "c", texto: "Que su exigibilidad quede sujeta a disponibilidad presupuestal sin control judicial." },
      { id: "d", texto: "Que solo sean exigibles mediante accion popular." },
    ],
    respuesta: "b",
    explicacion:
      "La progresividad implica avance gradual segun la capacidad del Estado y, correlativamente, la prohibicion de retroceso: toda medida regresiva se presume inconstitucional y debe justificarse rigurosamente.",
    dificultad: "media",
  },
  {
    uso: "ambos",
    competencia: "conocimientos",
    enunciado:
      "Cual es el efecto de la declaratoria de inexequibilidad de una norma legal por la Corte Constitucional, salvo que la propia sentencia disponga otra cosa?",
    opciones: [
      { id: "a", texto: "Efectos retroactivos desde la expedicion de la norma." },
      { id: "b", texto: "Efectos hacia el futuro a partir de la notificacion de la sentencia." },
      { id: "c", texto: "Efectos solo entre las partes del proceso." },
      { id: "d", texto: "Suspension de la norma por un ano prorrogable." },
    ],
    respuesta: "b",
    explicacion:
      "La regla general es que las sentencias de inexequibilidad producen efectos hacia el futuro. La Corte puede modular los efectos y darles alcance retroactivo, pero debe hacerlo expresamente.",
    dificultad: "alta",
  },
  {
    uso: "ambos",
    competencia: "conocimientos",
    enunciado:
      "En el regimen civil colombiano, que caracteriza a la obligacion solidaria pasiva?",
    opciones: [
      { id: "a", texto: "Cada deudor responde unicamente por su cuota." },
      { id: "b", texto: "El acreedor puede exigir el total de la deuda a cualquiera de los deudores." },
      { id: "c", texto: "La obligacion se extingue si uno de los deudores es insolvente." },
      { id: "d", texto: "Requiere siempre autorizacion judicial para hacerse efectiva." },
    ],
    respuesta: "b",
    explicacion:
      "En la solidaridad pasiva el acreedor puede dirigirse contra cualquiera de los deudores por el total. Quien paga tiene despues accion de repeticion contra los demas por su cuota.",
    dificultad: "baja",
  },
  {
    uso: "ambos",
    competencia: "conocimientos",
    enunciado:
      "Que principio impide que una persona sea juzgada dos veces por el mismo hecho?",
    opciones: [
      { id: "a", texto: "Favorabilidad." },
      { id: "b", texto: "Non bis in idem." },
      { id: "c", texto: "In dubio pro reo." },
      { id: "d", texto: "Legalidad." },
    ],
    respuesta: "b",
    explicacion:
      "El non bis in idem prohibe el doble juzgamiento por identidad de sujeto, hecho y fundamento. Es distinto de la favorabilidad, que resuelve el transito de leyes, y del in dubio pro reo, que es una regla de valoracion probatoria.",
    dificultad: "baja",
  },
  {
    uso: "simulacro",
    competencia: "conocimientos",
    enunciado:
      "En materia de familia, que criterio orienta prioritariamente toda decision que involucre a un menor de edad?",
    opciones: [
      { id: "a", texto: "La voluntad de los progenitores." },
      { id: "b", texto: "El interes superior del menor." },
      { id: "c", texto: "La capacidad economica del cuidador." },
      { id: "d", texto: "La continuidad del domicilio." },
    ],
    respuesta: "b",
    explicacion:
      "El interes superior del menor es un principio de rango constitucional que prevalece sobre cualquier otra consideracion, incluida la voluntad de los padres, y obliga a motivar la decision en funcion de ese interes concreto.",
    dificultad: "baja",
  },
  // --- Razonamiento juridico y argumentacion --------------------------------
  {
    uso: "ambos",
    competencia: "razonamiento",
    enunciado:
      "Que estructura corresponde a una motivacion judicial adecuada segun los estandares de argumentacion juridica?",
    opciones: [
      { id: "a", texto: "Transcripcion de las pruebas seguida de la parte resolutiva." },
      { id: "b", texto: "Premisa normativa, premisa factica acreditada y conclusion justificada." },
      { id: "c", texto: "Cita extensa de jurisprudencia y remision al precedente." },
      { id: "d", texto: "Resumen de los alegatos de ambas partes." },
    ],
    respuesta: "b",
    explicacion:
      "La justificacion interna de la decision exige que la conclusion se derive de una premisa normativa identificada y de hechos efectivamente acreditados. Las transcripciones y las citas no sustituyen ese razonamiento.",
    dificultad: "media",
  },
  {
    uso: "ambos",
    competencia: "razonamiento",
    enunciado:
      "Cuando dos principios constitucionales entran en tension en un caso concreto, cual es la tecnica de resolucion apropiada?",
    opciones: [
      { id: "a", texto: "Aplicar el criterio de norma posterior." },
      { id: "b", texto: "Declarar la invalidez del principio de menor jerarquia." },
      { id: "c", texto: "Ponderar, estableciendo precedencia condicionada a las circunstancias del caso." },
      { id: "d", texto: "Remitir el asunto a la Corte Constitucional." },
    ],
    respuesta: "c",
    explicacion:
      "Los principios no se excluyen entre si como las reglas. La colision se resuelve mediante ponderacion, que establece cual precede en las circunstancias concretas sin invalidar al otro.",
    dificultad: "alta",
  },
  {
    uso: "ambos",
    competencia: "razonamiento",
    enunciado:
      "Que se entiende por ratio decidendi de una providencia?",
    opciones: [
      { id: "a", texto: "El conjunto de consideraciones incidentales del fallo." },
      { id: "b", texto: "La regla de derecho determinante para resolver el caso." },
      { id: "c", texto: "La parte resolutiva de la sentencia." },
      { id: "d", texto: "El resumen de los hechos probados." },
    ],
    respuesta: "b",
    explicacion:
      "La ratio decidendi es la razon juridica necesaria para la decision, y es la que tiene fuerza vinculante como precedente. Se distingue de la obiter dicta, que son consideraciones no determinantes.",
    dificultad: "media",
  },
  {
    uso: "ambos",
    competencia: "razonamiento",
    enunciado:
      "Un juez se aparta del precedente de su superior funcional. Que carga asume?",
    opciones: [
      { id: "a", texto: "Ninguna, por el principio de autonomia judicial." },
      { id: "b", texto: "Referirse al precedente y justificar de forma suficiente por que se aparta." },
      { id: "c", texto: "Solicitar autorizacion previa al superior." },
      { id: "d", texto: "Remitir el expediente para que decida el superior." },
    ],
    respuesta: "b",
    explicacion:
      "La autonomia judicial permite apartarse del precedente, pero impone una carga argumentativa reforzada: identificar el precedente aplicable y exponer razones suficientes para la separacion. Omitirlo puede configurar defecto sustantivo.",
    dificultad: "alta",
  },
  {
    uso: "simulacro",
    competencia: "razonamiento",
    enunciado:
      "Que caracteriza al defecto factico como causal de procedencia de la tutela contra providencia judicial?",
    opciones: [
      { id: "a", texto: "La aplicacion de una norma derogada." },
      { id: "b", texto: "La valoracion probatoria arbitraria o la omision de pruebas determinantes." },
      { id: "c", texto: "La falta de competencia del funcionario." },
      { id: "d", texto: "El desconocimiento del precedente constitucional." },
    ],
    respuesta: "b",
    explicacion:
      "El defecto factico se configura cuando el juez decide sin sustento probatorio adecuado, valora la prueba de forma arbitraria u omite pruebas determinantes. Las demas opciones corresponden a defecto sustantivo, organico y de desconocimiento del precedente.",
    dificultad: "alta",
  },
  // --- Derecho procesal ------------------------------------------------------
  {
    uso: "ambos",
    competencia: "procesal",
    enunciado:
      "En el proceso verbal del Codigo General del Proceso, que actuacion corresponde a la audiencia inicial?",
    opciones: [
      { id: "a", texto: "Practicar la totalidad de las pruebas y dictar sentencia." },
      { id: "b", texto: "Conciliacion, interrogatorio de parte, fijacion del litigio y decreto de pruebas." },
      { id: "c", texto: "Unicamente el saneamiento del proceso." },
      { id: "d", texto: "Presentar los alegatos de conclusion." },
    ],
    respuesta: "b",
    explicacion:
      "La audiencia inicial concentra conciliacion, interrogatorio de las partes, saneamiento, fijacion del objeto del litigio y decreto de pruebas. La practica probatoria y los alegatos corresponden a la audiencia de instruccion y juzgamiento.",
    dificultad: "media",
  },
  {
    uso: "ambos",
    competencia: "procesal",
    enunciado:
      "Que consecuencia tiene la falta de agotamiento del requisito de procedibilidad de conciliacion extrajudicial cuando es exigible?",
    opciones: [
      { id: "a", texto: "Nulidad de todo lo actuado." },
      { id: "b", texto: "Rechazo de la demanda." },
      { id: "c", texto: "Suspension del proceso por treinta dias." },
      { id: "d", texto: "Continuacion del proceso con multa a la parte." },
    ],
    respuesta: "b",
    explicacion:
      "Cuando la conciliacion extrajudicial es requisito de procedibilidad, su omision conduce al rechazo de la demanda, no a una nulidad ni a una sancion pecuniaria.",
    dificultad: "media",
  },
  {
    uso: "ambos",
    competencia: "procesal",
    enunciado:
      "A quien corresponde, como regla general, la carga de la prueba en el proceso civil?",
    opciones: [
      { id: "a", texto: "Siempre al demandante." },
      { id: "b", texto: "A la parte que afirma el supuesto de hecho de la norma que invoca." },
      { id: "c", texto: "Al juez, en virtud del principio inquisitivo." },
      { id: "d", texto: "A quien tenga mayor capacidad economica." },
    ],
    respuesta: "b",
    explicacion:
      "Incumbe a cada parte probar el supuesto de hecho de las normas que consagran el efecto juridico que persigue. El juez puede distribuir la carga cuando una parte esta en mejor posicion de probar.",
    dificultad: "baja",
  },
  {
    uso: "ambos",
    competencia: "procesal",
    enunciado:
      "Que efecto produce la notificacion por conducta concluyente?",
    opciones: [
      { id: "a", texto: "Ninguno, debe repetirse la notificacion personal." },
      { id: "b", texto: "Tiene la parte por notificada desde que actua en el proceso sin alegar la falta de notificacion." },
      { id: "c", texto: "Anula lo actuado hasta ese momento." },
      { id: "d", texto: "Suspende terminos por cinco dias." },
    ],
    respuesta: "b",
    explicacion:
      "Cuando la parte actua en el proceso demostrando conocimiento de la providencia sin alegar la irregularidad, se entiende notificada. Es una manifestacion del principio de convalidacion.",
    dificultad: "media",
  },
  {
    uso: "simulacro",
    competencia: "procesal",
    enunciado:
      "Que ocurre con las actuaciones judiciales que deben adelantarse mediante el uso de las tecnologias de la informacion conforme a la Ley 2213 de 2022?",
    opciones: [
      { id: "a", texto: "Son opcionales y sujetas al acuerdo de las partes." },
      { id: "b", texto: "Se emplean preferentemente, garantizando el acceso a la administracion de justicia." },
      { id: "c", texto: "Solo proceden en procesos de minima cuantia." },
      { id: "d", texto: "Fueron derogadas al terminar la emergencia sanitaria." },
    ],
    respuesta: "b",
    explicacion:
      "La Ley 2213 de 2022 adopto de forma permanente el uso de las tecnologias de la informacion en las actuaciones judiciales, con el deber de garantizar el acceso efectivo a quienes no dispongan de medios digitales.",
    dificultad: "media",
  },
  // --- Etica judicial --------------------------------------------------------
  {
    uso: "ambos",
    competencia: "etica",
    enunciado:
      "Un juez advierte que tiene amistad intima con el apoderado de una de las partes. Que debe hacer?",
    opciones: [
      { id: "a", texto: "Continuar, pues la amistad no es causal legal." },
      { id: "b", texto: "Declararse impedido y remitir el expediente a quien corresponda." },
      { id: "c", texto: "Informarlo en la audiencia y continuar si las partes no se oponen." },
      { id: "d", texto: "Solicitar a la parte que cambie de apoderado." },
    ],
    respuesta: "b",
    explicacion:
      "La amistad intima es causal de impedimento. El funcionario debe declararla de oficio y separarse del conocimiento; no depende del consentimiento de las partes.",
    dificultad: "baja",
  },
  {
    uso: "ambos",
    competencia: "etica",
    enunciado:
      "Que principio impone al servidor judicial abstenerse de emitir conceptos publicos sobre procesos en curso a su cargo?",
    opciones: [
      { id: "a", texto: "Celeridad." },
      { id: "b", texto: "Reserva e imparcialidad." },
      { id: "c", texto: "Economia procesal." },
      { id: "d", texto: "Publicidad." },
    ],
    respuesta: "b",
    explicacion:
      "El deber de reserva protege la imparcialidad y la presuncion de inocencia. Pronunciarse publicamente sobre el fondo de un asunto en curso compromete la apariencia de imparcialidad, que es tan exigible como la imparcialidad misma.",
    dificultad: "baja",
  },
  {
    uso: "ambos",
    competencia: "etica",
    enunciado:
      "Cual es la naturaleza de la falta disciplinaria por mora judicial injustificada?",
    opciones: [
      { id: "a", texto: "Es siempre leve y se sanciona con amonestacion." },
      { id: "b", texto: "Su gravedad se valora segun el perjuicio causado y las circunstancias del despacho." },
      { id: "c", texto: "No constituye falta si hay congestion en el despacho." },
      { id: "d", texto: "Solo procede si media queja de la parte afectada." },
    ],
    respuesta: "b",
    explicacion:
      "La mora se califica atendiendo al perjuicio y al contexto. La congestion puede constituir causal de justificacion si esta acreditada, pero no excluye de por si la falta, y la actuacion disciplinaria puede iniciarse de oficio.",
    dificultad: "media",
  },
  // --- Gestion judicial ------------------------------------------------------
  {
    uso: "ambos",
    competencia: "gestion",
    enunciado:
      "Que finalidad principal persigue la gestion documental electronica del expediente judicial?",
    opciones: [
      { id: "a", texto: "Reducir el uso de papel exclusivamente." },
      { id: "b", texto: "Garantizar integridad, disponibilidad y trazabilidad de las actuaciones." },
      { id: "c", texto: "Permitir el acceso irrestricto de cualquier persona al expediente." },
      { id: "d", texto: "Sustituir la valoracion probatoria del juez." },
    ],
    respuesta: "b",
    explicacion:
      "El expediente electronico persigue que las actuaciones sean integras, esten disponibles y puedan trazarse. La reduccion de papel es un efecto, no la finalidad, y el acceso sigue sujeto a las reservas legales.",
    dificultad: "baja",
  },
  {
    uso: "ambos",
    competencia: "gestion",
    enunciado:
      "Al usar una herramienta de inteligencia artificial para apoyar la redaccion de una providencia, que se mantiene inalterado?",
    opciones: [
      { id: "a", texto: "El deber del juez de verificar el contenido y responder por la decision." },
      { id: "b", texto: "La necesidad de citar la herramienta como fuente de derecho." },
      { id: "c", texto: "La obligacion de consultar a las partes antes de usarla." },
      { id: "d", texto: "La reserva del expediente queda levantada." },
    ],
    respuesta: "a",
    explicacion:
      "La herramienta es un instrumento de trabajo. La responsabilidad por el contenido de la providencia y el deber de verificacion permanecen integramente en cabeza del funcionario que decide.",
    dificultad: "media",
  },
  {
    uso: "simulacro",
    competencia: "gestion",
    enunciado:
      "Que indicador refleja mejor la capacidad de un despacho para atender su carga de trabajo?",
    opciones: [
      { id: "a", texto: "El numero de procesos recibidos en el periodo." },
      { id: "b", texto: "La relacion entre procesos evacuados e ingresados en el mismo periodo." },
      { id: "c", texto: "El total de providencias notificadas." },
      { id: "d", texto: "El numero de audiencias programadas." },
    ],
    respuesta: "b",
    explicacion:
      "El indice de evacuacion, que compara salidas contra entradas, muestra si el despacho reduce o acumula inventario. Los volumenes absolutos por si solos no informan sobre la capacidad de respuesta.",
    dificultad: "media",
  },
  {
    uso: "simulacro",
    competencia: "gestion",
    enunciado:
      "Que medida protege adecuadamente los datos personales contenidos en providencias que se publican?",
    opciones: [
      { id: "a", texto: "Publicar el texto integro por transparencia." },
      { id: "b", texto: "Anonimizar los datos que permitan identificar a sujetos de especial proteccion." },
      { id: "c", texto: "No publicar ninguna providencia." },
      { id: "d", texto: "Publicar solo la parte resolutiva sin motivacion." },
    ],
    respuesta: "b",
    explicacion:
      "La publicidad de las decisiones se concilia con la proteccion de datos mediante anonimizacion de la informacion identificatoria, especialmente de menores y de sujetos de especial proteccion, conservando la motivacion.",
    dificultad: "media",
  },
];

const COMPETENCIAS_FISCAL: CompetenciaSeed[] = [
  { clave: "penal-sustantivo", nombre: "Derecho penal sustantivo", peso: 0.35 },
  { clave: "penal-procesal", nombre: "Sistema penal acusatorio", peso: 0.3 },
  { clave: "investigacion", nombre: "Direccion de la investigacion", peso: 0.25 },
  { clave: "etica-fiscal", nombre: "Etica y regimen disciplinario", peso: 0.1 },
];

const PREGUNTAS_FISCAL: PreguntaSeed[] = [
  {
    uso: "ambos",
    competencia: "penal-sustantivo",
    enunciado: "Que exige el principio de lesividad en materia penal?",
    opciones: [
      { id: "a", texto: "Que la conducta este descrita previamente en la ley." },
      { id: "b", texto: "Que la conducta lesione o ponga efectivamente en peligro un bien juridico tutelado." },
      { id: "c", texto: "Que el autor haya actuado con dolo." },
      { id: "d", texto: "Que exista denuncia de la victima." },
    ],
    respuesta: "b",
    explicacion:
      "La lesividad, o antijuridicidad material, exige afectacion real o puesta en peligro efectiva del bien juridico. La descripcion previa corresponde al principio de legalidad y el dolo a la culpabilidad.",
    dificultad: "media",
  },
  {
    uso: "ambos",
    competencia: "penal-sustantivo",
    enunciado: "Como opera el principio de favorabilidad ante un transito de leyes penales?",
    opciones: [
      { id: "a", texto: "Se aplica siempre la ley vigente al momento del fallo." },
      { id: "b", texto: "Se aplica la ley mas favorable al procesado, incluso si es posterior al hecho." },
      { id: "c", texto: "Se aplica siempre la ley vigente al momento del hecho." },
      { id: "d", texto: "Decide el fiscal segun la gravedad del delito." },
    ],
    respuesta: "b",
    explicacion:
      "La favorabilidad es una excepcion a la irretroactividad: la ley posterior mas benigna se aplica al procesado, e incluso al condenado, con independencia del momento del hecho.",
    dificultad: "baja",
  },
  {
    uso: "ambos",
    competencia: "penal-sustantivo",
    enunciado: "Que distingue el dolo eventual de la culpa con representacion?",
    opciones: [
      { id: "a", texto: "En el dolo eventual el autor deja el resultado librado al azar y lo acepta." },
      { id: "b", texto: "En la culpa con representacion el autor desconoce el riesgo." },
      { id: "c", texto: "No existe diferencia practica entre ambos." },
      { id: "d", texto: "El dolo eventual solo se predica de delitos contra la vida." },
    ],
    respuesta: "a",
    explicacion:
      "En ambos casos el autor se representa el resultado. La diferencia esta en la actitud frente a el: en el dolo eventual lo acepta o le resulta indiferente; en la culpa con representacion confia en poder evitarlo.",
    dificultad: "alta",
  },
  {
    uso: "ambos",
    competencia: "penal-procesal",
    enunciado: "Cual es la finalidad de la audiencia de formulacion de imputacion?",
    opciones: [
      { id: "a", texto: "Decidir sobre la responsabilidad del imputado." },
      { id: "b", texto: "Comunicar al imputado su calidad de tal e interrumpir la prescripcion." },
      { id: "c", texto: "Practicar las pruebas de la Fiscalia." },
      { id: "d", texto: "Fijar la pena aplicable." },
    ],
    respuesta: "b",
    explicacion:
      "La imputacion es un acto de comunicacion que vincula formalmente a la persona al proceso, habilita el ejercicio del derecho de defensa e interrumpe la prescripcion. No se debate responsabilidad ni se practican pruebas.",
    dificultad: "media",
  },
  {
    uso: "ambos",
    competencia: "penal-procesal",
    enunciado: "Que caracteriza al principio de oralidad en el sistema penal acusatorio?",
    opciones: [
      { id: "a", texto: "Que todas las actuaciones deben constar por escrito." },
      { id: "b", texto: "Que las decisiones se adoptan en audiencia publica con inmediacion del juez." },
      { id: "c", texto: "Que se prescinde del registro de las audiencias." },
      { id: "d", texto: "Que las partes no pueden presentar escritos." },
    ],
    respuesta: "b",
    explicacion:
      "La oralidad se realiza mediante audiencias publicas en las que el juez percibe directamente la prueba y los argumentos. Se conserva el registro de las audiencias y siguen existiendo actuaciones escritas puntuales.",
    dificultad: "baja",
  },
  {
    uso: "ambos",
    competencia: "penal-procesal",
    enunciado: "Que requisito habilita la imposicion de una medida de aseguramiento privativa de la libertad?",
    opciones: [
      { id: "a", texto: "La sola gravedad del delito imputado." },
      { id: "b", texto: "Inferencia razonable de autoria y necesidad conforme a un fin constitucional." },
      { id: "c", texto: "La solicitud conjunta de Fiscalia y victima." },
      { id: "d", texto: "La existencia de antecedentes penales." },
    ],
    respuesta: "b",
    explicacion:
      "Se requiere inferencia razonable de autoria o participacion y que la medida sea necesaria para un fin constitucionalmente admisible: comparecencia, proteccion de la comunidad o de la victima, o no obstruccion. La gravedad por si sola no basta.",
    dificultad: "alta",
  },
  {
    uso: "ambos",
    competencia: "investigacion",
    enunciado: "Que finalidad cumple el programa metodologico de la investigacion?",
    opciones: [
      { id: "a", texto: "Documentar la cadena de custodia." },
      { id: "b", texto: "Planear hipotesis, objetivos y actos de investigacion con la policia judicial." },
      { id: "c", texto: "Sustituir el escrito de acusacion." },
      { id: "d", texto: "Fijar la reparacion a la victima." },
    ],
    respuesta: "b",
    explicacion:
      "El programa metodologico es el instrumento de planeacion que el fiscal construye con la policia judicial: define hipotesis delictivas, objetivos probatorios y los actos de investigacion necesarios para verificarlos.",
    dificultad: "media",
  },
  {
    uso: "ambos",
    competencia: "investigacion",
    enunciado: "Cual es el proposito de la cadena de custodia?",
    opciones: [
      { id: "a", texto: "Acelerar el traslado de los elementos materiales probatorios." },
      { id: "b", texto: "Garantizar la autenticidad e identidad del elemento desde su recoleccion." },
      { id: "c", texto: "Determinar el valor probatorio del elemento." },
      { id: "d", texto: "Reemplazar el dictamen pericial." },
    ],
    respuesta: "b",
    explicacion:
      "La cadena de custodia documenta el recorrido del elemento para acreditar que lo exhibido en juicio es lo mismo que se recolecto y que no fue alterado. El valor probatorio lo determina el juez.",
    dificultad: "baja",
  },
  {
    uso: "ambos",
    competencia: "investigacion",
    enunciado: "Que actos de investigacion requieren control judicial previo?",
    opciones: [
      { id: "a", texto: "Todos, sin excepcion." },
      { id: "b", texto: "Los que afectan derechos fundamentales, como la interceptacion de comunicaciones." },
      { id: "c", texto: "Ninguno, el control es siempre posterior." },
      { id: "d", texto: "Solo los que involucran a servidores publicos." },
    ],
    respuesta: "b",
    explicacion:
      "Los actos que restringen derechos fundamentales requieren autorizacion del juez de control de garantias, previa o posterior segun el caso. La interceptacion de comunicaciones y los registros domiciliarios estan sujetos a ese control.",
    dificultad: "alta",
  },
  {
    uso: "simulacro",
    competencia: "investigacion",
    enunciado: "Que debe hacer el fiscal cuando durante la investigacion surge prueba favorable al indiciado?",
    opciones: [
      { id: "a", texto: "Reservarla para la etapa de juicio." },
      { id: "b", texto: "Descubrirla a la defensa, en cumplimiento del principio de objetividad." },
      { id: "c", texto: "Excluirla del expediente." },
      { id: "d", texto: "Valorarla solo si la defensa la solicita." },
    ],
    respuesta: "b",
    explicacion:
      "El principio de objetividad obliga al fiscal a investigar tanto lo desfavorable como lo favorable al procesado y a descubrir el material exculpatorio. Ocultarlo compromete el debido proceso y genera responsabilidad disciplinaria.",
    dificultad: "media",
  },
  {
    uso: "ambos",
    competencia: "etica-fiscal",
    enunciado: "Que conducta compromete la imparcialidad objetiva del fiscal?",
    opciones: [
      { id: "a", texto: "Solicitar preclusion cuando no hay merito para acusar." },
      { id: "b", texto: "Pronunciarse publicamente sobre la responsabilidad del indiciado antes del juicio." },
      { id: "c", texto: "Descubrir material probatorio favorable a la defensa." },
      { id: "d", texto: "Aplicar un principio de oportunidad procedente." },
    ],
    respuesta: "b",
    explicacion:
      "Anticipar publicamente un juicio de responsabilidad vulnera la presuncion de inocencia y compromete la apariencia de imparcialidad. Las demas conductas son ejercicios correctos de la funcion.",
    dificultad: "baja",
  },
  {
    uso: "simulacro",
    competencia: "etica-fiscal",
    enunciado: "Que debe hacer el fiscal que tiene interes directo en la investigacion asignada?",
    opciones: [
      { id: "a", texto: "Continuar y dejar constancia en el expediente." },
      { id: "b", texto: "Manifestar el impedimento y separarse del conocimiento del asunto." },
      { id: "c", texto: "Consultar a las partes." },
      { id: "d", texto: "Delegar la actuacion en la policia judicial." },
    ],
    respuesta: "b",
    explicacion:
      "El interes en la actuacion es causal de impedimento. Debe manifestarse de forma inmediata para que el asunto sea reasignado; ni la constancia ni la delegacion subsanan la causal.",
    dificultad: "baja",
  },
];

export const ENTIDADES: EntidadSeed[] = [
  {
    slug: "rama-judicial",
    nombre: "Rama Judicial",
    sector: "Justicia",
    descripcion:
      "Administra justicia en el territorio nacional a traves de sus jurisdicciones ordinaria, contencioso administrativa, constitucional y de paz.",
    convocatorias: [
      {
        slug: "concurso-meritos-2026",
        nombre: "Concurso de Meritos 2026",
        estado: "abierta",
        descripcion:
          "Proceso de seleccion por meritos para la provision de cargos de funcionarios y empleados de la Rama Judicial. Comprende prueba de conocimientos, prueba de competencias, valoracion de antecedentes y entrevista.",
        fechaCierre: "2026-11-27",
        vacantes: 428,
        cargos: [
          {
            slug: "juez-municipal",
            nombre: "Juez Municipal",
            grado: "Nivel Municipal",
            salarioCOP: 9850000,
            vacantes: 186,
            perfil:
              "Dirige un despacho judicial de primera instancia en el nivel municipal. Resuelve procesos de su competencia, dirige audiencias, valora la prueba y profiere decisiones motivadas, gestionando ademas el inventario y el equipo del despacho.",
            competencias: COMPETENCIAS_JUEZ,
            preguntas: PREGUNTAS_JUEZ,
          },
        ],
      },
    ],
  },
  {
    slug: "fiscalia-general",
    nombre: "Fiscalia General de la Nacion",
    sector: "Justicia",
    descripcion:
      "Ejerce la accion penal y dirige la investigacion de las conductas punibles, con el apoyo de la policia judicial.",
    convocatorias: [
      {
        slug: "convocatoria-fiscales-2026",
        nombre: "Convocatoria Fiscal Delegado 2026",
        estado: "inscripciones",
        descripcion:
          "Proceso de seleccion para cargos de Fiscal Delegado ante Jueces Penales Municipales. Evalua conocimientos en derecho penal sustantivo y procesal, direccion de la investigacion y competencias comportamentales.",
        fechaCierre: "2026-10-15",
        vacantes: 96,
        cargos: [
          {
            slug: "fiscal-delegado-municipal",
            nombre: "Fiscal Delegado ante Jueces Penales Municipales",
            grado: "Fiscal Delegado I",
            salarioCOP: 8420000,
            vacantes: 96,
            perfil:
              "Ejerce la accion penal ante los jueces penales municipales. Dirige la investigacion con la policia judicial, adopta decisiones sobre el ejercicio de la accion e interviene en las audiencias del sistema acusatorio.",
            competencias: COMPETENCIAS_FISCAL,
            preguntas: PREGUNTAS_FISCAL,
          },
        ],
      },
    ],
  },
];

/** Numero de preguntas que se presentan en cada modalidad. */
export const PREGUNTAS_DIAGNOSTICO = 12;
export const PREGUNTAS_SIMULACRO = 15;
/** Duracion del simulacro en minutos. */
export const MINUTOS_SIMULACRO = 20;
