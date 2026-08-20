/**
 * Observatorio Juridico - contenido de DEMOSTRACION.
 *
 * Todas las publicaciones estan marcadas con esDemo = true y la interfaz lo
 * senala visiblemente. Los analisis se apoyan en normas colombianas
 * efectivamente vigentes y de referencia publica (Ley 1581 de 2012, Ley 1564
 * de 2012, Ley 1437 de 2011, Ley 2213 de 2022). No se citan providencias
 * concretas ni se atribuyen decisiones a corporaciones judiciales: el
 * prototipo no debe presentar como hechos reales contenidos redactados para
 * la demostracion.
 */

export type PublicacionSeed = {
  slug: string;
  titulo: string;
  resumen: string;
  cuerpo: string;
  categoria: string;
  etiquetas: string[];
  fuente: string;
  destacada: boolean;
  /** Dias hacia atras desde la fecha de siembra. */
  diasAtras: number;
};

export const CATEGORIAS_OBSERVATORIO = [
  "Jurisprudencia",
  "Normativa",
  "Doctrina",
  "LegalTech",
  "Concursos",
] as const;

export const PUBLICACIONES: PublicacionSeed[] = [
  {
    slug: "expediente-electronico-consolidacion",
    titulo: "El expediente electronico deja de ser transitorio: que cambia en la practica",
    resumen:
      "La adopcion permanente de las tecnologias de la informacion en las actuaciones judiciales reordena plazos, notificaciones y gestion documental. Analisis de sus efectos operativos en el despacho.",
    cuerpo: `<p>La incorporacion de las tecnologias de la informacion a las actuaciones judiciales dejo de ser una medida excepcional para convertirse en el modo ordinario de tramitar. La Ley 2213 de 2022 recogio de forma permanente el uso de medios digitales en la actuacion judicial, con el deber correlativo de garantizar el acceso efectivo a quienes no disponen de ellos.</p>
<h3>Tres efectos operativos inmediatos</h3>
<p><strong>Notificaciones.</strong> El correo electronico registrado adquiere una centralidad que obliga a las partes a mantenerlo vigente y monitoreado. La carga de verificar la recepcion se desplaza, y con ella la discusion sobre el computo de terminos.</p>
<p><strong>Aportacion de la prueba.</strong> El documento nativo digital pasa a ser la regla y no la excepcion. Esto exige del litigante un cuidado nuevo con los metadatos, la integridad del archivo y la trazabilidad de su obtencion.</p>
<p><strong>Gestion del inventario.</strong> El expediente digital permite medir el estado del despacho con una granularidad que antes no existia. Esa visibilidad es una oportunidad de gestion y, al mismo tiempo, una exposicion nueva frente a los indicadores de rendimiento.</p>
<h3>El punto de friccion</h3>
<p>La garantia de acceso para quienes carecen de medios digitales sigue siendo el asunto mas delicado. La digitalizacion no puede convertirse en una barrera de entrada a la administracion de justicia, y el diseno de los canales alternos determina si el balance se sostiene.</p>
<h3>Que revisar en su practica</h3>
<ul>
<li>Que canal de notificacion tiene registrado en cada proceso activo.</li>
<li>Como conserva la integridad de los documentos que aporta.</li>
<li>Si su flujo de trabajo deja rastro verificable de cada actuacion.</li>
</ul>`,
    categoria: "Normativa",
    etiquetas: ["Expediente electronico", "Ley 2213 de 2022", "Gestion judicial"],
    fuente: "Analisis de demostracion - Observatorio ENCLAVE",
    destacada: true,
    diasAtras: 3,
  },
  {
    slug: "debida-diligencia-algoritmica-despachos",
    titulo: "Debida diligencia algoritmica: el estandar que se esta formando",
    resumen:
      "Cuando un despacho incorpora una herramienta de IA asume deberes que no estaban escritos. Propuesta de una lista de verificacion aplicable desde hoy.",
    cuerpo: `<p>La discusion sobre inteligencia artificial en el ejercicio juridico se ha movido de la pregunta sobre si conviene usarla a la pregunta sobre bajo que condiciones. Ese desplazamiento tiene consecuencias: define un estandar de conducta profesional exigible.</p>
<h3>El nucleo del estandar</h3>
<p>La responsabilidad por el contenido de un escrito no se transfiere a la herramienta que ayudo a producirlo. Quien firma responde. De ahi se derivan tres deberes concretos:</p>
<ul>
<li><strong>Verificacion.</strong> Todo dato verificable que provenga de un sistema generativo debe contrastarse en la fuente oficial antes de incorporarse a una actuacion.</li>
<li><strong>Trazabilidad.</strong> Debe ser posible reconstruir despues que informacion y que version del sistema produjeron una salida determinada.</li>
<li><strong>Proteccion de la informacion.</strong> Enviar el contenido de un expediente a un tercero es un tratamiento de datos, y con frecuencia de datos sensibles.</li>
</ul>
<h3>Por que importa antes de que exista regulacion especifica</h3>
<p>El deber de diligencia profesional no espera a que se expida una norma sectorial. Los regimenes de responsabilidad disciplinaria y civil ya ofrecen el marco: lo que cambia es el contenido concreto de la conducta exigible, que se define por el estado del conocimiento disponible.</p>
<blockquote>La pregunta relevante en una eventual controversia no sera si el abogado uso una herramienta de IA, sino si documento la decision de usarla y verifico su resultado.</blockquote>`,
    categoria: "LegalTech",
    etiquetas: ["Inteligencia artificial", "Responsabilidad profesional", "Debida diligencia"],
    fuente: "Analisis de demostracion - Observatorio ENCLAVE",
    destacada: true,
    diasAtras: 8,
  },
  {
    slug: "datos-sensibles-expediente-judicial",
    titulo: "Datos sensibles en el expediente: obligaciones que suelen pasarse por alto",
    resumen:
      "El regimen de proteccion de datos de la Ley 1581 de 2012 aplica al despacho juridico. Que significa en terminos de retencion, acceso y publicacion.",
    cuerpo: `<p>El expediente juridico concentra informacion que el regimen colombiano de proteccion de datos personales califica como sensible: historia clinica, situacion economica detallada, datos de menores, origen etnico, orientacion sexual, afiliacion sindical o politica. La Ley 1581 de 2012 impone condiciones reforzadas para su tratamiento.</p>
<h3>Tres obligaciones frecuentemente omitidas</h3>
<p><strong>Retencion proporcional.</strong> Conservar indefinidamente todos los expedientes cerrados no es una practica neutra. El principio de temporalidad exige que el dato se conserve solo por el tiempo necesario para la finalidad que justifico su recoleccion.</p>
<p><strong>Control de acceso interno.</strong> No todo el equipo del despacho necesita acceso a todos los expedientes. La ausencia de segmentacion es una debilidad que se hace visible precisamente cuando ocurre un incidente.</p>
<p><strong>Evaluacion de terceros.</strong> Almacenamiento en la nube, herramientas de gestion, servicios de transcripcion y sistemas de IA son encargados del tratamiento. Su seleccion es una decision sujeta al deber de diligencia.</p>
<h3>Publicacion de providencias</h3>
<p>La publicidad de las decisiones judiciales convive con la proteccion de datos mediante anonimizacion. Suprimir la informacion que permite identificar a sujetos de especial proteccion conserva intacto el valor de la motivacion como precedente y como control publico.</p>`,
    categoria: "Normativa",
    etiquetas: ["Proteccion de datos", "Ley 1581 de 2012", "Datos sensibles"],
    fuente: "Analisis de demostracion - Observatorio ENCLAVE",
    destacada: false,
    diasAtras: 14,
  },
  {
    slug: "prueba-electronica-criterios-autenticidad",
    titulo: "Prueba electronica: los criterios de autenticidad que decide el caso",
    resumen:
      "Aportar una captura de pantalla no equivale a probar. Guia sobre integridad, autenticidad y cadena de custodia aplicada a lo digital.",
    cuerpo: `<p>La evidencia digital llega al proceso con una fragilidad que la prueba documental tradicional no tenia: es facil de producir, facil de alterar y dificil de verificar sin metodo. El Codigo General del Proceso, Ley 1564 de 2012, reconoce el valor probatorio de los mensajes de datos, pero ese reconocimiento no releva de acreditar autenticidad e integridad.</p>
<h3>Que se debe acreditar</h3>
<ul>
<li><strong>Autenticidad.</strong> Que el mensaje proviene efectivamente de quien se afirma. La titularidad de una cuenta no equivale por si sola a la autoria del mensaje.</li>
<li><strong>Integridad.</strong> Que el contenido no fue alterado desde su generacion. Aqui los metadatos y los valores de verificacion del archivo hacen el trabajo pesado.</li>
<li><strong>Trazabilidad de la obtencion.</strong> Como llego el elemento a manos de quien lo aporta. Una obtencion irregular contamina la prueba con independencia de su contenido.</li>
</ul>
<h3>El error mas comun</h3>
<p>Aportar una captura de pantalla como si fuera el documento. La captura es una representacion, no el mensaje de datos. Cuando la contraparte la controvierte, quien la aporto suele descubrir que ya no dispone del original ni de los metadatos que habrian sostenido su autenticidad.</p>
<h3>Recomendacion practica</h3>
<p>Preserve el archivo nativo desde el primer momento, documente como lo obtuvo y en que fecha, y conserve inalterada la copia original mientras trabaja sobre duplicados.</p>`,
    categoria: "Doctrina",
    etiquetas: ["Prueba electronica", "Codigo General del Proceso", "Evidencia digital"],
    fuente: "Analisis de demostracion - Observatorio ENCLAVE",
    destacada: false,
    diasAtras: 19,
  },
  {
    slug: "concurso-meritos-rama-judicial-2026",
    titulo: "Concurso de meritos 2026: como se estructura la preparacion por competencias",
    resumen:
      "Preparar un concurso no es repasar todo el derecho. Metodo para identificar brechas y asignar el tiempo de estudio donde produce puntaje.",
    cuerpo: `<p>El error mas costoso en la preparacion de un concurso de meritos es distribuir el tiempo de estudio de forma uniforme. Las pruebas evaluan competencias con pesos distintos, y el aspirante llega con niveles muy desiguales entre ellas.</p>
<h3>Secuencia recomendada</h3>
<ol>
<li><strong>Diagnostico por competencias.</strong> Establecer el punto de partida real, desagregado. Un promedio global no dice donde estudiar.</li>
<li><strong>Priorizacion ponderada.</strong> Cruzar la brecha detectada con el peso de la competencia en la prueba. Una brecha grande en una competencia de peso bajo rinde menos que una brecha moderada en una de peso alto.</li>
<li><strong>Estudio dirigido.</strong> Trabajar sobre las dos o tres competencias priorizadas, no sobre el temario completo.</li>
<li><strong>Simulacro cronometrado.</strong> Reproducir las condiciones de tiempo de la prueba. La gestion del reloj es en si misma una competencia.</li>
<li><strong>Nuevo diagnostico.</strong> Medir el desplazamiento y reajustar la prioridad.</li>
</ol>
<h3>Sobre el indice de preparacion</h3>
<p>Un indicador agregado sirve para sostener la constancia y detectar estancamiento, pero solo si se lee junto con el desglose por competencia. El numero no reemplaza el diagnostico: lo resume.</p>`,
    categoria: "Concursos",
    etiquetas: ["Concurso de meritos", "Rama Judicial", "Preparacion"],
    fuente: "Analisis de demostracion - Observatorio ENCLAVE",
    destacada: true,
    diasAtras: 5,
  },
  {
    slug: "motivacion-decision-judicial-estandares",
    titulo: "Motivacion de la decision judicial: cuando una providencia esta bien fundada",
    resumen:
      "La extension no es motivacion. Estructura minima de una justificacion que resiste el control del superior y de la tutela.",
    cuerpo: `<p>La motivacion cumple dos funciones simultaneas: justifica la decision ante las partes y hace posible su control. Una providencia extensa puede estar inmotivada, y una breve puede estar impecablemente fundada.</p>
<h3>Estructura minima</h3>
<p><strong>Premisa normativa.</strong> Identificacion de la regla aplicable y, cuando hay varias posibles, justificacion de la elegida. Aqui es donde se resuelven los problemas de interpretacion.</p>
<p><strong>Premisa factica.</strong> Hechos efectivamente acreditados con indicacion del medio de prueba que los sostiene. No basta afirmar que un hecho esta probado: debe decirse con que.</p>
<p><strong>Conclusion.</strong> Derivacion explicita de la consecuencia juridica a partir de las dos premisas anteriores.</p>
<h3>Los dos vicios mas frecuentes</h3>
<p>El primero es la transcripcion: reproducir extensamente pruebas y alegatos sin realizar la operacion de valoracion. El segundo es la remision generica al precedente sin identificar la ratio aplicable ni verificar la analogia con el caso.</p>
<h3>Apartarse del precedente</h3>
<p>Es legitimo, pero impone una carga argumentativa reforzada: identificar el precedente vigente, exponer por que no resulta aplicable o por que debe modificarse, y hacerlo de manera suficiente. Omitir esa carga es lo que convierte la separacion en un defecto.</p>`,
    categoria: "Doctrina",
    etiquetas: ["Argumentacion juridica", "Precedente", "Motivacion"],
    fuente: "Analisis de demostracion - Observatorio ENCLAVE",
    destacada: false,
    diasAtras: 26,
  },
  {
    slug: "supervision-contractual-responsabilidad",
    titulo: "Supervision de contratos estatales: donde empieza y termina la responsabilidad",
    resumen:
      "El supervisor no es un observador. Delimitacion de sus deberes de vigilancia y de las consecuencias de su omision.",
    cuerpo: `<p>La designacion como supervisor de un contrato estatal traslada al designado un conjunto de deberes cuyo incumplimiento genera responsabilidad disciplinaria, fiscal y eventualmente penal. La practica muestra que esos deberes suelen asumirse sin una comprension precisa de su alcance.</p>
<h3>Contenido del deber de vigilancia</h3>
<ul>
<li>Verificar el cumplimiento efectivo del objeto contractual, no solo la presentacion de informes.</li>
<li>Requerir oportunamente ante incumplimientos, dejando constancia escrita.</li>
<li>Certificar el cumplimiento solo sobre hechos que le consten.</li>
<li>Alertar a la entidad cuando advierta riesgos de incumplimiento.</li>
</ul>
<h3>El punto critico</h3>
<p>La certificacion de cumplimiento como requisito para el pago es el momento de mayor exposicion. Certificar sobre la base de un informe del contratista sin verificacion propia es la omision que con mayor frecuencia deriva en responsabilidad fiscal.</p>
<h3>Documentacion defendible</h3>
<p>La defensa del supervisor se construye durante la ejecucion, no despues. Informes periodicos con soporte, registro de requerimientos y evidencia de las verificaciones realizadas son lo que permite demostrar diligencia cuando el asunto se controvierte.</p>`,
    categoria: "Doctrina",
    etiquetas: ["Contratacion estatal", "Supervision", "Responsabilidad fiscal"],
    fuente: "Analisis de demostracion - Observatorio ENCLAVE",
    destacada: false,
    diasAtras: 33,
  },
  {
    slug: "medios-control-contencioso-eleccion",
    titulo: "Eleccion del medio de control: el error que caduca la pretension",
    resumen:
      "Escoger mal el medio de control no siempre se corrige. Criterios de delimitacion entre nulidad y restablecimiento, reparacion directa y controversias contractuales.",
    cuerpo: `<p>La eleccion del medio de control en la jurisdiccion contencioso administrativa determina el termino de caducidad, los requisitos de procedibilidad y el objeto del debate. El error en esa eleccion suele advertirse cuando el termino del medio correcto ya vencio.</p>
<h3>Criterio de delimitacion</h3>
<p><strong>Nulidad y restablecimiento del derecho.</strong> Procede cuando el dano proviene de un acto administrativo y se pretende su anulacion junto con el restablecimiento. La existencia del acto es lo determinante.</p>
<p><strong>Reparacion directa.</strong> Procede cuando el dano proviene de un hecho, una omision, una operacion administrativa o la ocupacion de un inmueble. No hay acto que anular.</p>
<p><strong>Controversias contractuales.</strong> Procede respecto de controversias derivadas de un contrato estatal, incluidos los actos expedidos con ocasion de la actividad contractual.</p>
<h3>La zona gris</h3>
<p>El caso dificil aparece cuando el dano se origina en la ejecucion de un acto administrativo. La regla de orientacion es preguntarse si la pretension exige la desaparicion del acto del ordenamiento: si la respuesta es afirmativa, el medio es nulidad y restablecimiento.</p>
<h3>Verificacion previa</h3>
<p>Antes de presentar la demanda conviene revisar de forma expresa el termino de caducidad aplicable al medio elegido y el agotamiento de los requisitos de procedibilidad. La Ley 1437 de 2011 fija los terminos y su computo.</p>`,
    categoria: "Doctrina",
    etiquetas: ["CPACA", "Medios de control", "Caducidad"],
    fuente: "Analisis de demostracion - Observatorio ENCLAVE",
    destacada: false,
    diasAtras: 41,
  },
  {
    slug: "automatizacion-despachos-resultados",
    titulo: "Automatizacion en despachos: que funciono y que no",
    resumen:
      "Balance de las iniciativas de automatizacion en la gestion judicial. Las ganancias estan en el trabajo repetitivo, no en la decision.",
    cuerpo: `<p>Las experiencias de automatizacion en la gestion de despachos permiten distinguir con claridad donde la tecnologia produce ganancia y donde genera trabajo adicional.</p>
<h3>Lo que consistentemente funciona</h3>
<ul>
<li><strong>Clasificacion y enrutamiento de entradas.</strong> Ordenar lo que llega segun tipo y urgencia libera tiempo de personal calificado sin afectar ninguna decision.</li>
<li><strong>Generacion de actos de tramite estandarizados.</strong> Autos que siguen una plantilla estable y no requieren valoracion.</li>
<li><strong>Alertas de vencimiento.</strong> Prevencion de mora por control automatico de terminos.</li>
<li><strong>Busqueda documental dentro del expediente.</strong> Localizacion de piezas en expedientes voluminosos.</li>
</ul>
<h3>Lo que no funciona</h3>
<p>Todo intento de automatizar la valoracion probatoria o la decision de fondo. No solo por razones normativas: los resultados son tecnicamente deficientes porque el sistema carece de acceso a los elementos que el juez percibe en audiencia.</p>
<h3>La leccion transversal</h3>
<p>El retorno aparece cuando la automatizacion se aplica al trabajo de soporte y libera capacidad humana para lo que exige criterio. Cuando se intenta lo contrario, el resultado tipico es un sistema que produce borradores que alguien debe revisar integramente, lo que anula la ganancia.</p>`,
    categoria: "LegalTech",
    etiquetas: ["Automatizacion", "Gestion judicial", "Transformacion digital"],
    fuente: "Analisis de demostracion - Observatorio ENCLAVE",
    destacada: false,
    diasAtras: 48,
  },
  {
    slug: "tutela-contra-providencia-causales",
    titulo: "Tutela contra providencia judicial: el filtro de procedencia",
    resumen:
      "Repaso de los requisitos generales y de las causales especificas que hacen procedente el amparo frente a una decision judicial.",
    cuerpo: `<p>La procedencia excepcional de la tutela contra providencias judiciales esta sujeta a un doble filtro: requisitos generales de procedibilidad y causales especificas de procedencia.</p>
<h3>Requisitos generales</h3>
<ul>
<li>Relevancia constitucional del asunto.</li>
<li>Agotamiento de todos los medios ordinarios y extraordinarios disponibles.</li>
<li>Inmediatez entre la providencia y la solicitud de amparo.</li>
<li>Cuando se alega irregularidad procesal, que esta tenga efecto decisivo en la sentencia.</li>
<li>Identificacion razonable de los hechos y de los derechos vulnerados.</li>
<li>Que no se trate de una sentencia de tutela.</li>
</ul>
<h3>Causales especificas</h3>
<p><strong>Defecto organico.</strong> Falta absoluta de competencia del funcionario.</p>
<p><strong>Defecto procedimental.</strong> Actuacion al margen del procedimiento establecido.</p>
<p><strong>Defecto factico.</strong> Valoracion probatoria arbitraria u omision de prueba determinante.</p>
<p><strong>Defecto sustantivo.</strong> Aplicacion de norma inaplicable, derogada o inconstitucional.</p>
<p><strong>Error inducido.</strong> Decision adoptada por engano de un tercero.</p>
<p><strong>Decision sin motivacion.</strong> Ausencia de sustento factico y juridico.</p>
<p><strong>Desconocimiento del precedente.</strong> Separacion injustificada del precedente vinculante.</p>
<p><strong>Violacion directa de la Constitucion.</strong></p>
<h3>Uso practico del esquema</h3>
<p>La solicitud debe estructurarse identificando expresamente que causal se invoca y acreditando cada requisito general. Las tutelas que se limitan a discrepar de la valoracion del juez, sin encuadrar el reproche en una causal, no superan el filtro.</p>`,
    categoria: "Jurisprudencia",
    etiquetas: ["Tutela", "Via de hecho", "Procedencia"],
    fuente: "Analisis de demostracion - Observatorio ENCLAVE",
    destacada: false,
    diasAtras: 11,
  },
];
