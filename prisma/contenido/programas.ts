/**
 * Catalogo formativo de DEMOSTRACION.
 * Precios, intensidades y contenidos son ilustrativos para el prototipo.
 */

export type ProgramaSeed = {
  slug: string;
  titulo: string;
  resumen: string;
  descripcion: string;
  tipo: "curso" | "diplomado" | "masterclass" | "ruta" | "concurso";
  area: string;
  modalidad: string;
  nivel: string;
  intensidad: number;
  duracionSemanas: number;
  precioCOP: number;
  gratuito: boolean;
  destacado: boolean;
  imagenTono: string;
  expertoSlug: string;
  certificaHoras: number;
  temario: { titulo: string; lecciones: string[] }[];
  resultados: string[];
  requisitos: string[];
  dirigidoA: string[];
};

export const PROGRAMAS: ProgramaSeed[] = [
  {
    slug: "fundamentos-ia-derecho",
    titulo: "Fundamentos de Inteligencia Artificial aplicada al Derecho",
    resumen:
      "Comprenda que hace y que no hace un sistema de IA, y como incorporarlo al ejercicio juridico con criterio tecnico y responsabilidad profesional.",
    descripcion:
      "La inteligencia artificial ya interviene en la busqueda de jurisprudencia, la revision documental y la gestion de despachos. Este curso entrega el marco conceptual minimo para que un abogado entienda como funcionan estos sistemas, donde aportan valor real y donde introducen riesgos que comprometen la responsabilidad profesional. El recorrido combina fundamentos, casos aplicados al contexto colombiano y un metodo de debida diligencia algoritmica que el participante puede aplicar de inmediato en su practica.",
    tipo: "curso",
    area: "LegalTech",
    modalidad: "Virtual asincronico",
    nivel: "Basico",
    intensidad: 40,
    duracionSemanas: 6,
    precioCOP: 890000,
    gratuito: false,
    destacado: true,
    imagenTono: "marca",
    expertoSlug: "julian-restrepo-cadavid",
    certificaHoras: 40,
    temario: [
      {
        titulo: "Marco conceptual de la inteligencia artificial",
        lecciones: [
          "Que es y que no es inteligencia artificial",
          "Aprendizaje automatico y modelos de lenguaje",
          "Lectura: glosario tecnico para juristas",
        ],
      },
      {
        titulo: "Aplicaciones en la practica juridica",
        lecciones: [
          "Busqueda y analisis de jurisprudencia",
          "Revision documental y contratos",
          "Actividad: diagnostico de un flujo de trabajo",
        ],
      },
      {
        titulo: "Riesgos, sesgos y debida diligencia algoritmica",
        lecciones: [
          "Sesgo, alucinacion y trazabilidad",
          "Datos personales y deber de confidencialidad",
          "Lectura: lista de verificacion de debida diligencia",
        ],
      },
      {
        titulo: "Evaluacion final",
        lecciones: ["Cuestionario de cierre"],
      },
    ],
    resultados: [
      "Explicar en lenguaje preciso como funciona un modelo de lenguaje y cuales son sus limites.",
      "Identificar tareas juridicas donde la IA aporta valor y aquellas donde su uso es desaconsejable.",
      "Aplicar una lista de verificacion de debida diligencia antes de incorporar una herramienta de IA.",
      "Reconocer los deberes de confidencialidad y proteccion de datos que se activan al usar estas herramientas.",
    ],
    requisitos: [
      "Titulo profesional en Derecho o estudiante de ultimos semestres.",
      "No se requieren conocimientos previos de programacion ni de estadistica.",
      "Conexion a internet y navegador actualizado.",
    ],
    dirigidoA: [
      "Abogados litigantes que evaluan incorporar herramientas de IA",
      "Servidores judiciales y de entidades publicas",
      "Equipos juridicos internos y direcciones de asuntos legales",
    ],
  },
  {
    slug: "diplomado-contratacion-estatal",
    titulo: "Diplomado en Contratacion Estatal y Supervision de Contratos",
    resumen:
      "Recorrido completo por el ciclo contractual publico, desde la planeacion hasta la liquidacion, con enfasis en la funcion de supervision.",
    descripcion:
      "Programa intensivo dirigido a quienes estructuran, ejecutan o vigilan contratos estatales. Aborda la etapa precontractual, las modalidades de seleccion, la ejecucion y la liquidacion, con especial atencion a las responsabilidades del supervisor y del interventor. Cada modulo incorpora casos practicos y formatos de trabajo reutilizables.",
    tipo: "diplomado",
    area: "Derecho administrativo",
    modalidad: "Virtual en vivo",
    nivel: "Intermedio",
    intensidad: 120,
    duracionSemanas: 16,
    precioCOP: 2400000,
    gratuito: false,
    destacado: true,
    imagenTono: "acento",
    expertoSlug: "marcela-ossa-rivera",
    certificaHoras: 120,
    temario: [
      {
        titulo: "Etapa precontractual",
        lecciones: [
          "Planeacion y estudios previos",
          "Analisis del sector y estimacion del riesgo",
          "Modalidades de seleccion",
        ],
      },
      {
        titulo: "Ejecucion contractual",
        lecciones: [
          "Perfeccionamiento y requisitos de ejecucion",
          "Modificaciones, adiciones y prorrogas",
          "Regimen sancionatorio contractual",
        ],
      },
      {
        titulo: "Supervision e interventoria",
        lecciones: [
          "Alcance y limites de la supervision",
          "Informes y soportes documentales",
          "Responsabilidad del supervisor",
        ],
      },
      {
        titulo: "Cierre del contrato",
        lecciones: ["Liquidacion bilateral y unilateral", "Cierre del expediente contractual"],
      },
    ],
    resultados: [
      "Estructurar estudios previos consistentes con el analisis del sector.",
      "Seleccionar la modalidad de contratacion adecuada y justificarla tecnicamente.",
      "Ejercer la supervision documentando adecuadamente cada actuacion.",
      "Adelantar la liquidacion del contrato dentro de los terminos aplicables.",
    ],
    requisitos: [
      "Experiencia previa en el sector publico o en contratacion con el Estado.",
      "Disponibilidad para sesiones sincronicas semanales.",
    ],
    dirigidoA: [
      "Supervisores e interventores de contratos estatales",
      "Abogados de areas de contratacion",
      "Profesionales de planeacion y de control interno",
    ],
  },
  {
    slug: "preparacion-juez-municipal",
    titulo: "Preparacion para el Concurso de Juez Municipal",
    resumen:
      "Ruta estructurada por competencias con diagnostico inicial, plan de estudio personalizado y simulacros cronometrados.",
    descripcion:
      "Programa disenado alrededor del perfil de competencias del cargo de Juez Municipal. Comienza con un diagnostico que ubica el punto de partida del aspirante, entrega un plan de estudio priorizado por brechas y sostiene el avance con simulacros que reproducen las condiciones de la prueba. Se integra con Ruta al Cargo 360 y con el indice IPC para seguir la evolucion semana a semana.",
    tipo: "concurso",
    area: "Concursos de meritos",
    modalidad: "Mixto",
    nivel: "Avanzado",
    intensidad: 60,
    duracionSemanas: 10,
    precioCOP: 1250000,
    gratuito: false,
    destacado: true,
    imagenTono: "marca",
    expertoSlug: "carolina-betancur-rios",
    certificaHoras: 60,
    temario: [
      {
        titulo: "Diagnostico y plan de trabajo",
        lecciones: ["Prueba diagnostica por competencias", "Lectura del IPC y priorizacion"],
      },
      {
        titulo: "Nucleo de conocimientos juridicos",
        lecciones: [
          "Derecho constitucional aplicado",
          "Derecho civil y de familia",
          "Derecho penal general",
        ],
      },
      {
        titulo: "Razonamiento y gestion del proceso",
        lecciones: [
          "Argumentacion y estructura de la decision judicial",
          "Direccion de audiencias",
          "Gestion judicial y herramientas digitales",
        ],
      },
      {
        titulo: "Simulacros",
        lecciones: ["Tres simulacros cronometrados con retroalimentacion"],
      },
    ],
    resultados: [
      "Conocer con precision el perfil de competencias evaluado en el concurso.",
      "Contar con un plan de estudio priorizado por brechas propias, no generico.",
      "Sostener un ritmo de practica medible a traves del IPC.",
      "Enfrentar la prueba con simulacros equivalentes en formato y tiempo.",
    ],
    requisitos: [
      "Cumplir los requisitos de inscripcion del concurso vigente.",
      "Dedicacion sugerida de seis horas semanales.",
    ],
    dirigidoA: [
      "Aspirantes al cargo de Juez Municipal",
      "Servidores de la Rama Judicial en proceso de ascenso",
      "Abogados litigantes que buscan vincularse a la Rama",
    ],
  },
  {
    slug: "masterclass-prueba-electronica",
    titulo: "Masterclass: Prueba electronica y evidencia digital",
    resumen:
      "Sesion intensiva sobre aportacion, autenticidad y contradiccion de la evidencia digital en el proceso.",
    descripcion:
      "Masterclass practica sobre el tratamiento de mensajes de datos, capturas, correos electronicos y registros digitales dentro del proceso judicial. Se revisan los criterios de autenticidad e integridad, la cadena de custodia aplicada a lo digital y los errores mas frecuentes al aportar este tipo de prueba.",
    tipo: "masterclass",
    area: "Derecho procesal",
    modalidad: "Virtual asincronico",
    nivel: "Intermedio",
    intensidad: 4,
    duracionSemanas: 1,
    precioCOP: 0,
    gratuito: true,
    destacado: true,
    imagenTono: "exito",
    expertoSlug: "carolina-betancur-rios",
    certificaHoras: 4,
    temario: [
      {
        titulo: "Sesion unica",
        lecciones: [
          "Mensajes de datos y equivalencia funcional",
          "Autenticidad, integridad y cadena de custodia",
          "Contradiccion de la prueba digital",
          "Errores frecuentes y como evitarlos",
        ],
      },
    ],
    resultados: [
      "Aportar evidencia digital con los soportes de autenticidad adecuados.",
      "Identificar los puntos debiles de una prueba electronica de la contraparte.",
      "Documentar la cadena de custodia digital de forma defendible.",
    ],
    requisitos: ["Ninguno. Sesion abierta a todo publico juridico."],
    dirigidoA: [
      "Litigantes de cualquier especialidad",
      "Servidores judiciales",
      "Estudiantes de ultimos semestres",
    ],
  },
  {
    slug: "ruta-litigio-administrativo",
    titulo: "Ruta de formacion: Litigio ante la Jurisdiccion Contencioso Administrativa",
    resumen:
      "Itinerario de cuatro programas encadenados, del medio de control a la audiencia, con acompanamiento continuo.",
    descripcion:
      "Ruta de formacion progresiva para abogados que litigan contra el Estado o lo representan. Encadena cuatro programas que van desde la eleccion del medio de control adecuado hasta la sustentacion en audiencia, pasando por la construccion probatoria y los recursos. La ruta se cursa en el orden sugerido y habilita un certificado consolidado al completarla.",
    tipo: "ruta",
    area: "Derecho administrativo",
    modalidad: "Virtual asincronico",
    nivel: "Intermedio",
    intensidad: 90,
    duracionSemanas: 14,
    precioCOP: 1980000,
    gratuito: false,
    destacado: false,
    imagenTono: "info",
    expertoSlug: "marcela-ossa-rivera",
    certificaHoras: 90,
    temario: [
      {
        titulo: "Modulo 1 - Medios de control",
        lecciones: ["Nulidad y restablecimiento del derecho", "Reparacion directa", "Controversias contractuales"],
      },
      {
        titulo: "Modulo 2 - Requisitos de procedibilidad",
        lecciones: ["Conciliacion extrajudicial", "Caducidad y oportunidad", "Agotamiento de la via administrativa"],
      },
      {
        titulo: "Modulo 3 - Construccion probatoria",
        lecciones: ["Carga de la prueba frente al Estado", "Prueba pericial y tecnica", "Prueba documental publica"],
      },
      {
        titulo: "Modulo 4 - Audiencia y recursos",
        lecciones: ["Audiencia inicial y de pruebas", "Alegatos y sentencia", "Recursos ordinarios y extraordinarios"],
      },
    ],
    resultados: [
      "Elegir el medio de control procedente y sustentar su procedencia.",
      "Verificar requisitos de procedibilidad antes de presentar la demanda.",
      "Construir el acervo probatorio adecuado al medio de control elegido.",
      "Intervenir con solvencia en las audiencias del proceso contencioso.",
    ],
    requisitos: [
      "Titulo profesional en Derecho.",
      "Se recomienda experiencia previa en litigio.",
    ],
    dirigidoA: [
      "Abogados litigantes en lo contencioso administrativo",
      "Apoderados de entidades publicas",
      "Equipos de defensa juridica del Estado",
    ],
  },
  {
    slug: "masterclass-proteccion-datos",
    titulo: "Masterclass: Proteccion de datos personales en el ejercicio juridico",
    resumen:
      "Como cumple un despacho o una direccion juridica el regimen de proteccion de datos sin frenar su operacion.",
    descripcion:
      "El expediente juridico esta lleno de datos personales, muchos de ellos sensibles. Esta masterclass traduce el regimen colombiano de proteccion de datos a decisiones concretas de un despacho: que se puede almacenar, por cuanto tiempo, con quien se puede compartir y que hacer ante un incidente de seguridad.",
    tipo: "masterclass",
    area: "LegalTech",
    modalidad: "Virtual asincronico",
    nivel: "Basico",
    intensidad: 6,
    duracionSemanas: 1,
    precioCOP: 320000,
    gratuito: false,
    destacado: false,
    imagenTono: "acento",
    expertoSlug: "julian-restrepo-cadavid",
    certificaHoras: 6,
    temario: [
      {
        titulo: "Sesion unica",
        lecciones: [
          "Principios del regimen de proteccion de datos",
          "Datos sensibles en el expediente juridico",
          "Encargados, terceros y herramientas en la nube",
          "Respuesta ante incidentes de seguridad",
        ],
      },
    ],
    resultados: [
      "Clasificar correctamente los datos que trata un despacho.",
      "Definir politicas de retencion y de acceso proporcionales.",
      "Evaluar proveedores tecnologicos desde la perspectiva del tratamiento de datos.",
    ],
    requisitos: ["Ninguno."],
    dirigidoA: [
      "Titulares de despachos y firmas",
      "Direcciones juridicas",
      "Responsables de cumplimiento",
    ],
  },
  {
    slug: "diplomado-derecho-laboral",
    titulo: "Diplomado en Derecho Laboral y Seguridad Social",
    resumen:
      "Actualizacion integral en relaciones laborales individuales y colectivas, y en el sistema de seguridad social.",
    descripcion:
      "Programa de actualizacion para profesionales que gestionan relaciones laborales. Cubre la contratacion, la jornada, la remuneracion, la terminacion del vinculo y el regimen disciplinario, junto con los componentes del sistema de seguridad social integral y la gestion del riesgo laboral.",
    tipo: "diplomado",
    area: "Derecho laboral",
    modalidad: "Virtual en vivo",
    nivel: "Intermedio",
    intensidad: 100,
    duracionSemanas: 14,
    precioCOP: 1890000,
    gratuito: false,
    destacado: false,
    imagenTono: "info",
    expertoSlug: "fernando-aguirre-molina",
    certificaHoras: 100,
    temario: [
      {
        titulo: "Relacion laboral individual",
        lecciones: ["Elementos del contrato de trabajo", "Jornada y remuneracion", "Terminacion del vinculo"],
      },
      {
        titulo: "Relaciones colectivas",
        lecciones: ["Sindicatos y fuero sindical", "Negociacion colectiva", "Conflicto colectivo"],
      },
      {
        titulo: "Seguridad social",
        lecciones: ["Sistema de pensiones", "Sistema de salud", "Riesgos laborales"],
      },
      {
        titulo: "Procedimiento",
        lecciones: ["Proceso ordinario laboral", "Acciones especiales"],
      },
    ],
    resultados: [
      "Estructurar vinculaciones laborales conforme al marco vigente.",
      "Gestionar procesos disciplinarios laborales con las garantias debidas.",
      "Orientar consultas sobre prestaciones del sistema de seguridad social.",
    ],
    requisitos: ["Titulo profesional en Derecho, Administracion o areas afines."],
    dirigidoA: [
      "Abogados laboralistas",
      "Areas de talento humano",
      "Consultores en relaciones laborales",
    ],
  },
];
