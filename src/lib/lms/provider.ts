/**
 * Contrato del motor academico (LMS).
 * ---------------------------------------------------------------------------
 * La experiencia de curso de ENCLAVE consume UNICAMENTE esta interfaz. Hoy la
 * sirve LocalLmsProvider; MoodleLmsProvider implementa el mismo contrato sobre
 * los Web Services de Moodle (core_course_*, core_completion_*).
 *
 * Ver docs/ARCHITECTURE.md -> "Decision 2: motor academico".
 */

export type ItemLms = {
  id: string;
  slug: string;
  titulo: string;
  tipo: "leccion" | "video" | "lectura" | "actividad" | "cuestionario";
  duracionMin: number;
  orden: number;
  obligatorio: boolean;
  contenido: unknown;
};

export type SeccionLms = {
  id: string;
  titulo: string;
  resumen: string;
  orden: number;
  items: ItemLms[];
};

export type CursoLms = {
  id: string;
  programaId: string;
  programaSlug: string;
  titulo: string;
  bienvenida: string;
  objetivos: string[];
  secciones: SeccionLms[];
};

export type ProgresoLms = {
  itemsCompletados: string[];
  totalItems: number;
  porcentaje: number;
  siguienteItemSlug: string | null;
  completado: boolean;
};

export interface LmsProvider {
  readonly nombre: string;
  obtenerCursoPorPrograma(programaSlug: string): Promise<CursoLms | null>;
  obtenerProgreso(userId: string, cursoId: string): Promise<ProgresoLms>;
  marcarItem(
    userId: string,
    itemId: string,
    datos: { completado: boolean; puntaje?: number },
  ): Promise<void>;
  matricular(userId: string, programaId: string, origen: string): Promise<void>;
  estaMatriculado(userId: string, programaId: string): Promise<boolean>;
}
