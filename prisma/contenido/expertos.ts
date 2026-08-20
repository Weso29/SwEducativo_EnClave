/**
 * Docentes y expertos de DEMOSTRACION.
 * Son personas ficticias creadas para el prototipo. Cualquier parecido con
 * profesionales reales es coincidencia; deben reemplazarse por el claustro
 * real antes de cualquier publicacion.
 */

export type ExpertoSeed = {
  slug: string;
  nombre: string;
  titulo: string;
  bio: string;
  areas: string[];
  iniciales: string;
};

export const EXPERTOS: ExpertoSeed[] = [
  {
    slug: "marcela-ossa-rivera",
    nombre: "Marcela Ossa Rivera",
    titulo: "Doctora en Derecho Publico - Contratacion estatal",
    bio: "Veinte anos de ejercicio en derecho publico, con enfasis en estructuracion y supervision de contratos estatales. Ha acompanado a entidades del orden nacional en la depuracion de sus procesos de seleccion y dirige la linea de contratacion de ENCLAVE Formacion.",
    areas: ["Derecho administrativo", "Contratacion estatal", "Supervision contractual"],
    iniciales: "MO",
  },
  {
    slug: "julian-restrepo-cadavid",
    nombre: "Julian Restrepo Cadavid",
    titulo: "Abogado y magister en Derecho y Tecnologia",
    bio: "Trabaja en la frontera entre derecho y tecnologia: automatizacion de despachos, analitica de decisiones y gobernanza de sistemas de inteligencia artificial. Lidera la linea LegalTech y el diseno funcional de Justic-IA.",
    areas: ["LegalTech", "Inteligencia artificial", "Proteccion de datos"],
    iniciales: "JR",
  },
  {
    slug: "carolina-betancur-rios",
    nombre: "Carolina Betancur Rios",
    titulo: "Especialista en Derecho Procesal - Preparacion de concursos",
    bio: "Ha preparado a mas de mil aspirantes en procesos de meritos de la Rama Judicial y de entidades del Estado. Su metodologia combina diagnostico por competencias, practica intensiva y retroalimentacion individual.",
    areas: ["Derecho procesal", "Concursos de meritos", "Argumentacion juridica"],
    iniciales: "CB",
  },
  {
    slug: "fernando-aguirre-molina",
    nombre: "Fernando Aguirre Molina",
    titulo: "Especialista en Derecho Laboral y Seguridad Social",
    bio: "Litigante y consultor en relaciones laborales individuales y colectivas. Asesora areas de talento humano en el sector publico y privado, y dirige la linea laboral del catalogo de ENCLAVE.",
    areas: ["Derecho laboral", "Seguridad social", "Relaciones colectivas"],
    iniciales: "FA",
  },
];
