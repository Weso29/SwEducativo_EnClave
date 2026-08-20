/**
 * Curso completo de DEMOSTRACION:
 * "Fundamentos de Inteligencia Artificial aplicada al Derecho"
 *
 * Estructura equivalente a un curso Moodle: curso -> secciones -> modulos con
 * seguimiento de finalizacion. El contenido es material formativo redactado
 * para el prototipo, no reproduce obras de terceros.
 */

export type ItemSeed = {
  slug: string;
  titulo: string;
  tipo: "leccion" | "video" | "lectura" | "actividad" | "cuestionario";
  duracionMin: number;
  obligatorio?: boolean;
  contenido: Record<string, unknown>;
};

export type SeccionSeed = {
  titulo: string;
  resumen: string;
  items: ItemSeed[];
};

export const CURSO_IA: {
  programaSlug: string;
  bienvenida: string;
  objetivos: string[];
  secciones: SeccionSeed[];
} = {
  programaSlug: "fundamentos-ia-derecho",
  bienvenida:
    "Bienvenida a Fundamentos de Inteligencia Artificial aplicada al Derecho. Durante seis semanas construiremos un criterio propio para decidir cuando una herramienta de IA aporta valor a su ejercicio profesional y cuando introduce un riesgo que usted no puede asumir. No necesita conocimientos tecnicos previos: cada concepto se explica desde el problema juridico que resuelve.",
  objetivos: [
    "Explicar con precision como funciona un modelo de lenguaje y cuales son sus limites.",
    "Distinguir las tareas juridicas donde la IA aporta valor de aquellas donde su uso es desaconsejable.",
    "Aplicar una lista de verificacion de debida diligencia algoritmica antes de adoptar una herramienta.",
    "Identificar los deberes de confidencialidad y proteccion de datos que se activan al usar IA.",
  ],
  secciones: [
    {
      titulo: "Marco conceptual de la inteligencia artificial",
      resumen:
        "Vocabulario y modelos mentales necesarios para conversar de igual a igual con un equipo tecnico.",
      items: [
        {
          slug: "que-es-y-que-no-es-ia",
          titulo: "Que es y que no es inteligencia artificial",
          tipo: "leccion",
          duracionMin: 18,
          contenido: {
            html: `<p>La expresion <strong>inteligencia artificial</strong> agrupa tecnicas muy distintas entre si. Para un jurista, la distincion util no es tecnica sino funcional: importa saber <strong>que decide el sistema</strong>, <strong>con que informacion</strong> y <strong>quien responde</strong> por el resultado.</p>
<h3>Tres familias que conviene diferenciar</h3>
<ul>
<li><strong>Sistemas basados en reglas.</strong> Alguien escribio explicitamente las condiciones. Son auditables: se puede leer la regla que produjo la salida. Un liquidador de intereses o un validador de terminos procesales entra en esta categoria.</li>
<li><strong>Modelos de aprendizaje automatico.</strong> El sistema deriva patrones a partir de datos historicos. No hay una regla escrita que explique cada salida; hay una funcion ajustada estadisticamente. La calidad del resultado depende directamente de la calidad y representatividad de los datos de entrenamiento.</li>
<li><strong>Modelos de lenguaje.</strong> Una subespecie del anterior, entrenada para predecir texto plausible. Producen redaccion fluida con independencia de si el contenido es correcto. Esa disociacion entre fluidez y veracidad es el punto ciego que mas afecta al ejercicio juridico.</li>
</ul>
<h3>El error de categoria mas costoso</h3>
<p>Un modelo de lenguaje no consulta una base de datos juridica cuando responde, salvo que se le conecte expresamente a una. Genera la continuacion mas probable del texto. Por eso puede producir una cita con la estructura exacta de una referencia real, con numero de radicado y fecha verosimiles, sin que esa decision exista.</p>
<blockquote>Regla practica: todo dato verificable que salga de un modelo de lenguaje debe verificarse en la fuente oficial antes de incorporarse a una actuacion. Sin excepciones.</blockquote>
<h3>Que aporta entonces</h3>
<p>El valor no esta en que el sistema sepa derecho, sino en que procesa volumen y transforma texto con rapidez. Resumir seiscientas paginas de expediente, encontrar todas las clausulas de una carpeta contractual que se apartan de un modelo, o reescribir un parrafo tecnico en lenguaje claro son tareas donde el aporte es real y el riesgo es manejable, porque el jurista conserva el material fuente y puede contrastar.</p>`,
          },
        },
        {
          slug: "aprendizaje-automatico-y-modelos",
          titulo: "Aprendizaje automatico y modelos de lenguaje",
          tipo: "video",
          duracionMin: 12,
          contenido: {
            proveedor: "demo",
            duracion: "12:08",
            titulo: "Como aprende un modelo, explicado sin matematicas",
            descripcion:
              "Recorrido visual por el ciclo de vida de un modelo: datos de entrenamiento, ajuste, evaluacion y despliegue. Se enfatiza donde puede entrar un sesgo en cada etapa y quien deberia responder por el.",
            capitulos: [
              { tiempo: "00:00", titulo: "Del dato al modelo" },
              { tiempo: "03:20", titulo: "Que significa entrenar" },
              { tiempo: "06:45", titulo: "Por que un modelo puede equivocarse con seguridad" },
              { tiempo: "09:30", titulo: "Implicaciones para el ejercicio juridico" },
            ],
            transcripcionDestacada:
              "Un modelo no distingue entre un patron valido y un patron que solo existe porque los datos historicos venian sesgados. Reproduce lo que encontro. Esa es exactamente la razon por la que la revision humana no es un formalismo.",
          },
        },
        {
          slug: "glosario-tecnico-para-juristas",
          titulo: "Lectura: glosario tecnico para juristas",
          tipo: "lectura",
          duracionMin: 15,
          contenido: {
            html: `<p>Glosario minimo para sostener una conversacion tecnica sin perder precision juridica.</p>
<h3>Terminos de uso frecuente</h3>
<ul>
<li><strong>Modelo.</strong> Funcion ajustada sobre datos que, dada una entrada, produce una salida. No es un programa con reglas legibles.</li>
<li><strong>Entrenamiento.</strong> Proceso de ajuste de los parametros del modelo usando un conjunto de datos historicos.</li>
<li><strong>Inferencia.</strong> El momento en que el modelo ya entrenado produce una respuesta. Es lo que ocurre cuando usted escribe una consulta.</li>
<li><strong>Alucinacion.</strong> Salida fluida y bien formada pero factualmente falsa. No es un fallo del sistema: es una consecuencia directa de como funciona.</li>
<li><strong>Sesgo.</strong> Desviacion sistematica del resultado asociada a una caracteristica del dato de entrada. Puede ser estadistico o discriminatorio, y ambos importan juridicamente.</li>
<li><strong>Trazabilidad.</strong> Capacidad de reconstruir que informacion y que version del sistema produjeron una salida determinada. Es el requisito que hace posible auditar y, llegado el caso, defender la decision.</li>
<li><strong>Recuperacion aumentada.</strong> Arquitectura en la que el sistema primero busca documentos en una base controlada y luego redacta la respuesta citando esos documentos. Reduce la alucinacion pero no la elimina.</li>
<li><strong>Ajuste fino.</strong> Reentrenamiento parcial de un modelo con datos propios de un dominio. Mejora el estilo y el vocabulario; no convierte al modelo en una fuente autoritativa.</li>
</ul>
<h3>Terminos que conviene evitar</h3>
<p>Hablar de que el sistema <em>piensa</em>, <em>entiende</em> o <em>interpreta</em> introduce una atribucion de agencia que no corresponde y que enturbia el analisis de responsabilidad. Prefiera formulaciones operativas: el sistema <em>produce</em>, <em>clasifica</em>, <em>recupera</em> o <em>genera</em>.</p>`,
          },
        },
      ],
    },
    {
      titulo: "Aplicaciones en la practica juridica",
      resumen:
        "Donde la incorporacion de estas herramientas produce un retorno medible y bajo que condiciones.",
      items: [
        {
          slug: "busqueda-y-analisis-jurisprudencial",
          titulo: "Busqueda y analisis de jurisprudencia",
          tipo: "leccion",
          duracionMin: 20,
          contenido: {
            html: `<p>La busqueda jurisprudencial es el caso de uso donde la IA muestra un beneficio mas claro, siempre que la arquitectura sea la correcta.</p>
<h3>Busqueda por palabra clave frente a busqueda semantica</h3>
<p>La busqueda tradicional exige acertar con el termino exacto usado por el despacho. La busqueda semantica recupera decisiones que tratan el mismo problema aunque empleen vocabulario distinto. Para un problema descrito como <em>terminacion unilateral del contrato por incumplimiento del contratista</em>, la busqueda semantica alcanza decisiones que hablan de caducidad administrativa sin que usted haya escrito esa palabra.</p>
<h3>La condicion indispensable</h3>
<p>El sistema debe recuperar de una <strong>base documental controlada y verificable</strong>, y devolver el documento fuente, no solo un resumen. Si la herramienta no le permite abrir la providencia citada y leerla completa, no sirve para el trabajo juridico: no puede citar lo que no ha leido.</p>
<h3>Flujo de trabajo recomendado</h3>
<ol>
<li>Formule el problema juridico en lenguaje natural, con los hechos relevantes.</li>
<li>Revise el conjunto recuperado y descarte lo que no corresponde al supuesto.</li>
<li>Abra y lea integramente las decisiones que va a usar.</li>
<li>Verifique vigencia y linea jurisprudencial en la fuente oficial.</li>
<li>Solo entonces incorpore la cita a su escrito.</li>
</ol>
<p>El ahorro real esta en los pasos uno y dos, que es donde se consumia la mayor parte del tiempo. Los pasos tres a cinco no son delegables.</p>`,
          },
        },
        {
          slug: "revision-documental-y-contratos",
          titulo: "Revision documental y contratos",
          tipo: "video",
          duracionMin: 14,
          contenido: {
            proveedor: "demo",
            duracion: "14:32",
            titulo: "Revision asistida de una carpeta contractual",
            descripcion:
              "Demostracion sobre una carpeta de contratos de demostracion: extraccion de clausulas, deteccion de desviaciones frente a un modelo y priorizacion de la revision humana.",
            capitulos: [
              { tiempo: "00:00", titulo: "El problema: volumen y consistencia" },
              { tiempo: "02:50", titulo: "Extraccion de clausulas clave" },
              { tiempo: "07:10", titulo: "Deteccion de desviaciones" },
              { tiempo: "11:05", titulo: "Que debe revisar siempre una persona" },
            ],
            transcripcionDestacada:
              "La herramienta no aprueba ni rechaza el contrato. Ordena la carpeta por riesgo para que el tiempo del abogado se concentre donde efectivamente hay una decision que tomar.",
          },
        },
        {
          slug: "actividad-diagnostico-flujo-trabajo",
          titulo: "Actividad: diagnostico de un flujo de trabajo",
          tipo: "actividad",
          duracionMin: 30,
          contenido: {
            instrucciones:
              "Seleccione una tarea repetitiva de su practica profesional actual y sometala al analisis de viabilidad visto en la seccion. El objetivo no es proponer una herramienta, sino determinar con argumentos si esa tarea es o no candidata a asistencia algoritmica.",
            pasos: [
              "Describa la tarea en una frase, indicando quien la ejecuta hoy y con que frecuencia.",
              "Estime el tiempo mensual que consume y el costo de un error en esa tarea.",
              "Clasifique la tarea segun su naturaleza: recuperacion, transformacion de texto, clasificacion o decision.",
              "Determine si existe una fuente de verdad verificable contra la cual contrastar la salida.",
              "Concluya si la tarea es candidata, y enuncie que control humano seria indispensable.",
            ],
            criterios: [
              "La tarea esta descrita con precision operativa, no en terminos generales.",
              "El costo del error esta estimado explicitamente.",
              "La clasificacion de la tarea es coherente con la descripcion.",
              "La conclusion se sostiene en los pasos anteriores y no en una preferencia previa.",
            ],
            entregable:
              "Documento de una a dos paginas con los cinco puntos resueltos.",
            nota: "En el prototipo la actividad se marca como completada al registrar su reflexion. En produccion se habilita entrega de archivo y retroalimentacion del tutor.",
          },
        },
      ],
    },
    {
      titulo: "Riesgos, sesgos y debida diligencia algoritmica",
      resumen:
        "El nucleo del curso: como decidir responsablemente y como documentar esa decision.",
      items: [
        {
          slug: "sesgo-alucinacion-trazabilidad",
          titulo: "Sesgo, alucinacion y trazabilidad",
          tipo: "leccion",
          duracionMin: 22,
          contenido: {
            html: `<p>Los tres riesgos que un jurista debe saber nombrar y gestionar.</p>
<h3>Alucinacion</h3>
<p>Es la produccion de contenido factualmente falso con apariencia de correccion. En materia juridica se manifiesta como referencias inexistentes, atribucion erronea de una tesis a una corporacion, o citas textuales que nunca fueron escritas. La mitigacion no es pedirle al sistema que no invente: es exigir que toda afirmacion verificable venga acompanada del documento fuente, y verificarla.</p>
<h3>Sesgo</h3>
<p>El modelo reproduce las regularidades de sus datos de entrenamiento, incluidas las que provienen de practicas discriminatorias historicas. Cuando un sistema apoya decisiones que afectan derechos, el sesgo deja de ser un problema de calidad y pasa a ser un problema de igualdad ante la ley. Esto exige evaluar el desempeno del sistema de forma desagregada, no solo en promedio.</p>
<h3>Trazabilidad</h3>
<p>Es la capacidad de reconstruir despues que produjo una salida: que version del sistema, que documentos, que consulta. Sin trazabilidad no hay auditoria posible ni defensa posible. Es el requisito que convierte el uso de una herramienta en una decision profesional documentada y no en un acto de fe.</p>
<h3>Donde queda la responsabilidad</h3>
<p>La incorporacion de una herramienta no desplaza el deber profesional. Quien firma responde por el contenido de lo que firma. El sistema es un instrumento de trabajo, en el mismo sentido en que lo es una base de datos o un asistente: su uso no atenua la diligencia exigible, y su mal funcionamiento no constituye por si mismo una excusa.</p>`,
          },
        },
        {
          slug: "datos-personales-y-confidencialidad",
          titulo: "Datos personales y deber de confidencialidad",
          tipo: "leccion",
          duracionMin: 18,
          contenido: {
            html: `<p>Al pegar el texto de un expediente en una herramienta de terceros usted esta realizando una transferencia de informacion. Conviene tratarla como tal.</p>
<h3>Preguntas previas obligatorias</h3>
<ul>
<li>Que informacion sale efectivamente del despacho y hacia donde.</li>
<li>El proveedor usa esa informacion para entrenar sus modelos. Puede desactivarse.</li>
<li>Cuanto tiempo se retiene y bajo que condiciones se elimina.</li>
<li>Que ocurre ante un incidente de seguridad del proveedor y como se entera usted.</li>
<li>Existe un acuerdo que regule el tratamiento, o solo unos terminos de servicio genericos.</li>
</ul>
<h3>El expediente contiene datos sensibles</h3>
<p>Historias clinicas, situacion economica, datos de menores, informacion sobre origen etnico o afiliacion politica aparecen habitualmente en los procesos. El regimen colombiano de proteccion de datos personales, contenido en la Ley 1581 de 2012, impone condiciones reforzadas para su tratamiento. Estas condiciones no desaparecen porque el tratamiento se haga a traves de una herramienta.</p>
<h3>Medidas proporcionales</h3>
<p>Anonimizar antes de consultar, usar despliegues que no retengan informacion, restringir el uso a documentos publicos, o mantener la herramienta dentro de la infraestructura propia son opciones con distinto costo. La eleccion debe ser explicita y quedar documentada, no resultar del descuido.</p>`,
          },
        },
        {
          slug: "lista-verificacion-debida-diligencia",
          titulo: "Lectura: lista de verificacion de debida diligencia",
          tipo: "lectura",
          duracionMin: 12,
          contenido: {
            html: `<p>Instrumento de trabajo para evaluar cualquier herramienta antes de adoptarla. Se responde por escrito y se archiva: ese archivo es la evidencia de su diligencia.</p>
<h3>1. Proposito</h3>
<ul>
<li>Que tarea concreta va a asistir la herramienta.</li>
<li>Que decision sigue estando en manos de una persona.</li>
</ul>
<h3>2. Datos</h3>
<ul>
<li>Que informacion se envia al proveedor.</li>
<li>Se usa para entrenamiento. Puede desactivarse.</li>
<li>Cual es el periodo de retencion.</li>
</ul>
<h3>3. Calidad de la salida</h3>
<ul>
<li>La herramienta cita fuentes verificables y permite abrirlas.</li>
<li>Se probo con un conjunto de casos conocidos y se midio el error.</li>
</ul>
<h3>4. Trazabilidad</h3>
<ul>
<li>Queda registro de consultas y respuestas.</li>
<li>Es posible reconstruir una salida meses despues.</li>
</ul>
<h3>5. Control humano</h3>
<ul>
<li>Quien revisa antes de que la salida produzca efectos.</li>
<li>Ese control esta documentado en un procedimiento.</li>
</ul>
<h3>6. Responsabilidad</h3>
<ul>
<li>Que dice el contrato sobre errores del sistema.</li>
<li>Existe cobertura para el riesgo profesional asociado.</li>
</ul>
<blockquote>Si tres o mas puntos quedan sin respuesta, la herramienta no esta lista para el trabajo juridico. Eso no significa descartarla: significa que primero hay que resolver esos puntos.</blockquote>`,
          },
        },
      ],
    },
    {
      titulo: "Evaluacion final",
      resumen: "Cuestionario de cierre. Se aprueba con 70 puntos o mas.",
      items: [
        {
          slug: "cuestionario-final-ia-derecho",
          titulo: "Cuestionario de cierre",
          tipo: "cuestionario",
          duracionMin: 20,
          contenido: {
            puntajeAprobacion: 70,
            preguntas: [
              {
                id: "q1",
                enunciado:
                  "Un modelo de lenguaje entrega una respuesta que cita una providencia con radicado y fecha. Que conducta corresponde antes de incorporarla a un escrito?",
                opciones: [
                  { id: "a", texto: "Incorporarla, porque el formato del radicado es valido." },
                  { id: "b", texto: "Verificar la providencia en la fuente oficial y leerla completa." },
                  { id: "c", texto: "Pedir al modelo que confirme si la cita es real." },
                  { id: "d", texto: "Incorporarla senalando que proviene de una herramienta de IA." },
                ],
                respuesta: "b",
                explicacion:
                  "El modelo produce texto plausible, no consulta una base autoritativa. Pedirle que se autoconfirme no aporta garantia alguna, porque la confirmacion se genera con el mismo mecanismo. La unica conducta diligente es verificar en la fuente oficial.",
              },
              {
                id: "q2",
                enunciado:
                  "Cual de las siguientes es la definicion mas precisa de alucinacion en un modelo de lenguaje?",
                opciones: [
                  { id: "a", texto: "Un error de programacion que puede corregirse con una actualizacion." },
                  { id: "b", texto: "La negativa del modelo a responder una consulta." },
                  { id: "c", texto: "Una salida fluida y bien formada pero factualmente falsa." },
                  { id: "d", texto: "La lentitud del sistema ante consultas extensas." },
                ],
                respuesta: "c",
                explicacion:
                  "La alucinacion no es un defecto puntual sino una consecuencia del objetivo con el que se entrena el modelo: producir la continuacion mas probable del texto, que no coincide necesariamente con la verdad.",
              },
              {
                id: "q3",
                enunciado:
                  "Que caracteristica hace que una herramienta de busqueda jurisprudencial sea utilizable en trabajo juridico serio?",
                opciones: [
                  { id: "a", texto: "Que entregue un resumen breve de cada decision." },
                  { id: "b", texto: "Que recupere de una base controlada y permita abrir el documento fuente." },
                  { id: "c", texto: "Que responda en menos de tres segundos." },
                  { id: "d", texto: "Que este entrenada exclusivamente con derecho colombiano." },
                ],
                respuesta: "b",
                explicacion:
                  "Sin acceso al documento fuente no es posible verificar ni citar responsablemente. La velocidad y el resumen son comodidades; la verificabilidad es la condicion de uso.",
              },
              {
                id: "q4",
                enunciado:
                  "Por que la trazabilidad es un requisito y no una buena practica opcional?",
                opciones: [
                  { id: "a", texto: "Porque permite facturar el uso de la herramienta al cliente." },
                  { id: "b", texto: "Porque mejora el rendimiento del modelo con el tiempo." },
                  { id: "c", texto: "Porque sin ella no es posible auditar ni defender la decision adoptada." },
                  { id: "d", texto: "Porque lo exigen los terminos de servicio de los proveedores." },
                ],
                respuesta: "c",
                explicacion:
                  "La trazabilidad es lo que convierte el uso de la herramienta en una decision profesional documentada. Sin registro de que informacion y que version produjeron una salida, no hay auditoria ni defensa posible.",
              },
              {
                id: "q5",
                enunciado:
                  "Un despacho pega el texto integro de un expediente con datos de salud en una herramienta comercial de IA. Cual es la lectura correcta?",
                opciones: [
                  { id: "a", texto: "No hay tratamiento de datos porque la consulta es transitoria." },
                  { id: "b", texto: "Hay transferencia de datos, incluidos sensibles, que exige evaluacion previa." },
                  { id: "c", texto: "Es admisible si el abogado no guarda la respuesta." },
                  { id: "d", texto: "Es admisible siempre que la herramienta sea de un proveedor conocido." },
                ],
                respuesta: "b",
                explicacion:
                  "Enviar informacion a un tercero es un tratamiento de datos. Al tratarse de datos sensibles, el regimen de la Ley 1581 de 2012 impone condiciones reforzadas que no desaparecen por la naturaleza tecnologica del canal.",
              },
              {
                id: "q6",
                enunciado:
                  "Al aplicar la lista de verificacion de debida diligencia, tres de sus seis bloques quedan sin respuesta. Que conclusion corresponde?",
                opciones: [
                  { id: "a", texto: "Descartar definitivamente la herramienta." },
                  { id: "b", texto: "Adoptarla y resolver los puntos pendientes sobre la marcha." },
                  { id: "c", texto: "La herramienta no esta lista para trabajo juridico hasta resolver esos puntos." },
                  { id: "d", texto: "Adoptarla solo para asuntos de menor cuantia." },
                ],
                respuesta: "c",
                explicacion:
                  "La lista no es un filtro binario de aceptacion o rechazo definitivo: identifica que debe resolverse antes de usar la herramienta en trabajo real. Los puntos abiertos son tareas previas, no riesgos asumibles.",
              },
              {
                id: "q7",
                enunciado:
                  "Cual de estas tareas presenta el mejor balance entre valor aportado y riesgo controlable?",
                opciones: [
                  { id: "a", texto: "Redactar el fallo de un proceso disciplinario." },
                  { id: "b", texto: "Resumir un expediente extenso conservando acceso al documento original." },
                  { id: "c", texto: "Determinar la cuantia de una indemnizacion sin revision posterior." },
                  { id: "d", texto: "Decidir la admision de una demanda." },
                ],
                respuesta: "b",
                explicacion:
                  "El resumen con acceso al material fuente permite contrastar cada afirmacion y el jurista conserva el control. Las demas opciones trasladan al sistema una decision que afecta derechos.",
              },
              {
                id: "q8",
                enunciado:
                  "Que implica que un sistema presente sesgo cuando apoya decisiones que afectan derechos?",
                opciones: [
                  { id: "a", texto: "Un problema de calidad tecnica que resuelve el proveedor." },
                  { id: "b", texto: "Un problema de igualdad ante la ley que exige evaluacion desagregada." },
                  { id: "c", texto: "Una limitacion inevitable que basta con advertir al usuario." },
                  { id: "d", texto: "Un asunto que solo compete al area de tecnologia." },
                ],
                respuesta: "b",
                explicacion:
                  "Cuando el sistema apoya decisiones que afectan derechos, el sesgo deja de ser un indicador de calidad promedio y se convierte en una cuestion de igualdad, que obliga a medir el desempeno de forma desagregada y no solo global.",
              },
            ],
          },
        },
      ],
    },
  ],
};
