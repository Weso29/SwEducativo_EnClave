/**
 * Base de conocimiento de Justic-IA en modo demostracion.
 *
 * DemoAIProvider recupera de aqui: cada fragmento declara las palabras que lo
 * hacen recuperable y la referencia que se muestra como fuente en la UI. Todo
 * el contenido proviene del material sembrado en la plataforma, de modo que la
 * respuesta siempre puede rastrearse hasta una pantalla existente.
 */

export type FragmentoSeed = {
  titulo: string;
  referencia: string;
  tipo: "curso" | "observatorio" | "normativa";
  palabras: string[];
  contenido: string;
};

export const FRAGMENTOS: FragmentoSeed[] = [
  {
    titulo: "Que es y que no es inteligencia artificial",
    referencia: "Curso: Fundamentos de IA aplicada al Derecho - Seccion 1",
    tipo: "curso",
    palabras: [
      "inteligencia", "artificial", "modelo", "lenguaje", "aprendizaje",
      "automatico", "reglas", "algoritmo", "funciona", "definicion",
    ],
    contenido: `Para un jurista la distincion util entre sistemas de IA no es tecnica sino funcional: importa saber que decide el sistema, con que informacion y quien responde por el resultado.

Conviene diferenciar tres familias. Los **sistemas basados en reglas** tienen condiciones escritas explicitamente y son auditables. Los **modelos de aprendizaje automatico** derivan patrones de datos historicos, sin una regla legible que explique cada salida. Los **modelos de lenguaje** son una subespecie entrenada para predecir texto plausible, y producen redaccion fluida con independencia de si el contenido es correcto.

Esa disociacion entre fluidez y veracidad es el punto ciego que mas afecta al ejercicio juridico. Un modelo de lenguaje no consulta una base de datos juridica cuando responde, salvo que se le conecte expresamente a una.`,
  },
  {
    titulo: "Alucinacion, sesgo y trazabilidad",
    referencia: "Curso: Fundamentos de IA aplicada al Derecho - Seccion 3",
    tipo: "curso",
    palabras: [
      "alucinacion", "alucina", "sesgo", "sesgos", "trazabilidad", "riesgo",
      "riesgos", "error", "inventa", "falso", "discriminacion",
    ],
    contenido: `Son tres los riesgos que un jurista debe saber nombrar y gestionar.

La **alucinacion** es la produccion de contenido factualmente falso con apariencia de correccion: referencias inexistentes, atribucion erronea de una tesis, citas que nunca fueron escritas. No es un defecto puntual sino una consecuencia de como se entrena el modelo. La mitigacion consiste en exigir que toda afirmacion verificable venga con su documento fuente, y verificarla.

El **sesgo** aparece porque el modelo reproduce las regularidades de sus datos, incluidas las que provienen de practicas discriminatorias historicas. Cuando el sistema apoya decisiones que afectan derechos, deja de ser un problema de calidad y pasa a ser un problema de igualdad ante la ley.

La **trazabilidad** es la capacidad de reconstruir despues que version del sistema y que documentos produjeron una salida. Sin ella no hay auditoria posible ni defensa posible.`,
  },
  {
    titulo: "Debida diligencia algoritmica: lista de verificacion",
    referencia: "Curso: Fundamentos de IA aplicada al Derecho - Lectura de la Seccion 3",
    tipo: "curso",
    palabras: [
      "debida", "diligencia", "algoritmica", "verificacion", "lista", "checklist",
      "evaluar", "adoptar", "herramienta", "proveedor", "control",
    ],
    contenido: `La lista de verificacion se responde por escrito antes de adoptar cualquier herramienta, y ese archivo es la evidencia de su diligencia. Cubre seis bloques:

1. **Proposito.** Que tarea concreta asiste la herramienta y que decision sigue en manos de una persona.
2. **Datos.** Que informacion se envia al proveedor, si se usa para entrenamiento, si puede desactivarse y cuanto se retiene.
3. **Calidad de la salida.** Si cita fuentes verificables que puedan abrirse, y si se probo con casos conocidos midiendo el error.
4. **Trazabilidad.** Si queda registro de consultas y respuestas reconstruible meses despues.
5. **Control humano.** Quien revisa antes de que la salida produzca efectos, y si ese control esta documentado en un procedimiento.
6. **Responsabilidad.** Que dice el contrato sobre errores del sistema y si existe cobertura del riesgo profesional.

Si tres o mas bloques quedan sin respuesta, la herramienta no esta lista para trabajo juridico. Eso no significa descartarla: significa que primero hay que resolver esos puntos.`,
  },
  {
    titulo: "Datos personales y deber de confidencialidad",
    referencia: "Curso: Fundamentos de IA aplicada al Derecho - Seccion 3",
    tipo: "curso",
    palabras: [
      "datos", "personales", "confidencialidad", "proteccion", "sensibles",
      "expediente", "despacho", "privacidad", "habeas", "nube",
    ],
    contenido: `Al pegar el texto de un expediente en una herramienta de terceros usted realiza una transferencia de informacion y debe tratarla como tal.

Las preguntas previas son: que informacion sale del despacho y hacia donde; si el proveedor la usa para entrenar sus modelos y si eso puede desactivarse; cuanto tiempo se retiene; que ocurre ante un incidente de seguridad; y si existe un acuerdo que regule el tratamiento o solo terminos de servicio genericos.

El expediente contiene habitualmente datos sensibles: historias clinicas, situacion economica, datos de menores, origen etnico o afiliacion politica. El regimen colombiano de proteccion de datos personales, contenido en la Ley 1581 de 2012, impone condiciones reforzadas que no desaparecen porque el tratamiento se haga a traves de una herramienta.

Las medidas proporcionales incluyen anonimizar antes de consultar, usar despliegues que no retengan informacion, restringir el uso a documentos publicos o mantener la herramienta en infraestructura propia. La eleccion debe ser explicita y documentada.`,
  },
  {
    titulo: "Busqueda jurisprudencial asistida",
    referencia: "Curso: Fundamentos de IA aplicada al Derecho - Seccion 2",
    tipo: "curso",
    palabras: [
      "busqueda", "jurisprudencia", "jurisprudencial", "semantica", "buscar",
      "providencia", "sentencia", "consultar", "recuperacion", "citar",
    ],
    contenido: `La busqueda jurisprudencial es el caso de uso donde la IA muestra un beneficio mas claro, siempre que la arquitectura sea la correcta.

La busqueda semantica recupera decisiones que tratan el mismo problema aunque empleen vocabulario distinto al que usted escribio. La condicion indispensable es que el sistema recupere de una base documental controlada y verificable, y devuelva el documento fuente, no solo un resumen: no puede citar lo que no ha leido.

El flujo recomendado es formular el problema en lenguaje natural, revisar el conjunto recuperado y descartar lo que no corresponde, abrir y leer integramente lo que va a usar, verificar vigencia en la fuente oficial, y solo entonces incorporar la cita. El ahorro esta en los dos primeros pasos; los tres ultimos no son delegables.`,
  },
  {
    titulo: "Perfil de competencias del cargo de Juez Municipal",
    referencia: "Ruta al Cargo 360 - Concurso de Meritos 2026",
    tipo: "observatorio",
    palabras: [
      "juez", "municipal", "concurso", "meritos", "competencias", "cargo",
      "evalua", "perfil", "rama", "judicial", "prueba", "convocatoria",
    ],
    contenido: `El cargo de Juez Municipal se evalua en cinco competencias con pesos diferenciados:

- **Conocimientos juridicos generales** (35%): constitucional, civil, familia y penal general.
- **Razonamiento juridico y argumentacion** (25%): estructura de la motivacion, ponderacion, manejo del precedente.
- **Derecho procesal y direccion del proceso** (20%): audiencias, carga de la prueba, notificaciones, terminos.
- **Etica judicial y regimen disciplinario** (10%): impedimentos, reserva, mora judicial.
- **Gestion judicial y competencias digitales** (10%): expediente electronico, indicadores de gestion, proteccion de datos en la publicacion de providencias.

La preparacion eficaz no distribuye el tiempo de forma uniforme: cruza la brecha detectada en el diagnostico con el peso de cada competencia y concentra el estudio donde produce mas puntaje.`,
  },
  {
    titulo: "Como se calcula el IPC",
    referencia: "Ruta al Cargo 360 - Indice de Preparacion para el Concurso",
    tipo: "observatorio",
    palabras: [
      "ipc", "indice", "preparacion", "calcula", "formula", "puntaje",
      "medir", "progreso", "diagnostico", "resultado",
    ],
    contenido: `El IPC, Indice de Preparacion para el Concurso, resume en un numero de 0 a 100 la posicion actual del aspirante frente al perfil del cargo. Se compone de tres factores:

- **Desempeno** (55%): resultado del ultimo diagnostico o simulacro, ponderado por el peso de cada competencia en el cargo.
- **Cobertura formativa** (25%): avance promedio en los programas de la plataforma en los que esta matriculado.
- **Consistencia** (20%): regularidad de la practica, medida por el numero de intentos realizados. Satura a los cinco intentos, de modo que acumular practica no infla artificialmente el indice.

Los niveles son: Inicial hasta 44, En desarrollo de 45 a 64, Competitivo de 65 a 79 y Optimo desde 80.

El indice es un resumen, no un sustituto del diagnostico: debe leerse siempre junto con el desglose por competencia.`,
  },
  {
    titulo: "Prueba electronica y criterios de autenticidad",
    referencia: "Observatorio Juridico - Prueba electronica",
    tipo: "observatorio",
    palabras: [
      "prueba", "electronica", "evidencia", "digital", "autenticidad",
      "integridad", "cadena", "custodia", "captura", "pantalla", "metadatos",
      "mensaje", "correo",
    ],
    contenido: `La evidencia digital llega al proceso con una fragilidad que la prueba documental tradicional no tenia. El Codigo General del Proceso, Ley 1564 de 2012, reconoce el valor probatorio de los mensajes de datos, pero ese reconocimiento no releva de acreditar autenticidad e integridad.

Se debe acreditar la **autenticidad** (que el mensaje proviene de quien se afirma; la titularidad de la cuenta no equivale a la autoria), la **integridad** (que el contenido no fue alterado, donde los metadatos hacen el trabajo pesado) y la **trazabilidad de la obtencion** (como llego el elemento a manos de quien lo aporta).

El error mas comun es aportar una captura de pantalla como si fuera el documento. La captura es una representacion, no el mensaje de datos. Preserve el archivo nativo desde el primer momento, documente como lo obtuvo y trabaje sobre duplicados.`,
  },
  {
    titulo: "Expediente electronico y actuacion judicial digital",
    referencia: "Observatorio Juridico - Normativa",
    tipo: "normativa",
    palabras: [
      "expediente", "electronico", "digital", "notificacion", "notificaciones",
      "ley", "2213", "actuaciones", "judiciales", "terminos", "virtual",
    ],
    contenido: `La Ley 2213 de 2022 adopto de forma permanente el uso de las tecnologias de la informacion en las actuaciones judiciales, con el deber correlativo de garantizar el acceso efectivo a quienes no disponen de medios digitales.

Sus tres efectos operativos inmediatos son: el correo electronico registrado adquiere centralidad en las **notificaciones**, lo que obliga a mantenerlo vigente y monitoreado; el documento nativo digital pasa a ser la regla en la **aportacion de la prueba**, exigiendo cuidado con metadatos e integridad; y el expediente digital permite medir el estado del despacho con una granularidad nueva, lo que es a la vez oportunidad de **gestion** y exposicion frente a indicadores.

El punto de friccion persistente es la garantia de acceso para quienes carecen de medios digitales: la digitalizacion no puede convertirse en barrera de entrada a la administracion de justicia.`,
  },
  {
    titulo: "Regimen de proteccion de datos personales",
    referencia: "Observatorio Juridico - Normativa",
    tipo: "normativa",
    palabras: [
      "ley", "1581", "proteccion", "datos", "personales", "sensibles",
      "retencion", "tratamiento", "titular", "anonimizar", "publicacion",
    ],
    contenido: `El regimen colombiano de proteccion de datos personales esta contenido en la Ley 1581 de 2012 y aplica plenamente al despacho juridico.

Tres obligaciones se omiten con frecuencia. La **retencion proporcional**: conservar indefinidamente todos los expedientes cerrados no es neutro, porque el principio de temporalidad exige conservar el dato solo por el tiempo necesario para la finalidad que justifico su recoleccion. El **control de acceso interno**: no todo el equipo necesita acceso a todos los expedientes, y la ausencia de segmentacion se hace visible cuando ocurre un incidente. La **evaluacion de terceros**: almacenamiento en la nube, herramientas de gestion y sistemas de IA son encargados del tratamiento, y su seleccion esta sujeta al deber de diligencia.

En la publicacion de providencias, la publicidad se concilia con la proteccion de datos mediante anonimizacion de la informacion que permite identificar a sujetos de especial proteccion, conservando intacta la motivacion.`,
  },
  {
    titulo: "Motivacion de la decision judicial",
    referencia: "Observatorio Juridico - Doctrina",
    tipo: "observatorio",
    palabras: [
      "motivacion", "motivar", "providencia", "decision", "argumentacion",
      "premisa", "precedente", "ratio", "decidendi", "fundamentacion",
    ],
    contenido: `La motivacion justifica la decision ante las partes y hace posible su control. La extension no es motivacion: una providencia extensa puede estar inmotivada y una breve puede estar impecablemente fundada.

La estructura minima comprende la **premisa normativa** (identificacion de la regla aplicable y justificacion de la elegida cuando hay varias posibles), la **premisa factica** (hechos acreditados con indicacion del medio de prueba que los sostiene) y la **conclusion** (derivacion explicita de la consecuencia juridica).

Los dos vicios mas frecuentes son la transcripcion extensa de pruebas y alegatos sin realizar la valoracion, y la remision generica al precedente sin identificar la ratio decidendi aplicable ni verificar la analogia con el caso.

Apartarse del precedente es legitimo pero impone una carga argumentativa reforzada: identificar el precedente vigente y exponer de manera suficiente por que no resulta aplicable.`,
  },
  {
    titulo: "Supervision de contratos estatales",
    referencia: "Observatorio Juridico - Doctrina",
    tipo: "observatorio",
    palabras: [
      "supervision", "supervisor", "contrato", "contratos", "estatal",
      "interventoria", "certificacion", "responsabilidad", "fiscal", "vigilancia",
    ],
    contenido: `La designacion como supervisor traslada al designado deberes cuyo incumplimiento genera responsabilidad disciplinaria, fiscal y eventualmente penal.

El deber de vigilancia comprende verificar el cumplimiento efectivo del objeto contractual y no solo la presentacion de informes; requerir oportunamente ante incumplimientos dejando constancia escrita; certificar el cumplimiento solo sobre hechos que le consten; y alertar a la entidad cuando advierta riesgos.

El punto critico es la certificacion de cumplimiento como requisito para el pago: certificar sobre la base de un informe del contratista sin verificacion propia es la omision que con mayor frecuencia deriva en responsabilidad fiscal.

La defensa del supervisor se construye durante la ejecucion, no despues: informes periodicos con soporte, registro de requerimientos y evidencia de las verificaciones realizadas.`,
  },
];
