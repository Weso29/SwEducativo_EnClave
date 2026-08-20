import type {
  CursoLms,
  LmsProvider,
  ProgresoLms,
} from "./provider";

/**
 * MoodleLmsProvider
 * ---------------------------------------------------------------------------
 * Adaptador sobre los Web Services REST de Moodle. Se activa con
 * LMS_PROVIDER=moodle + MOODLE_BASE_URL + MOODLE_WS_TOKEN, apuntando a la
 * instancia que levanta infra/docker-compose.yml.
 *
 * Estado: cliente HTTP y mapeo de curso implementados; la escritura de
 * finalizacion queda pendiente de validar contra una instancia real, por lo
 * que el prototipo corre con LocalLmsProvider (ver docs/ARCHITECTURE.md y la
 * deuda P2 en docs/PROTOTYPE_STATUS.md).
 *
 * Funciones Moodle utilizadas:
 *   core_course_get_courses_by_field   -> localizar el curso por idnumber
 *   core_course_get_contents           -> secciones y modulos
 *   core_completion_get_activities_completion_status -> progreso
 *   core_completion_update_activity_completion_status_manually -> marcar
 *   enrol_manual_enrol_users           -> matricula
 */
export class MoodleLmsProvider implements LmsProvider {
  readonly nombre = "moodle";

  private get baseUrl(): string {
    const url = process.env.MOODLE_BASE_URL;
    if (!url) throw new Error("Falta MOODLE_BASE_URL para LMS_PROVIDER=moodle");
    return url.replace(/\/$/, "");
  }

  private get token(): string {
    const token = process.env.MOODLE_WS_TOKEN;
    if (!token) throw new Error("Falta MOODLE_WS_TOKEN para LMS_PROVIDER=moodle");
    return token;
  }

  /** Cliente unico para todas las llamadas a la API de Moodle. */
  private async llamar<T>(
    wsfunction: string,
    parametros: Record<string, string | number>,
  ): Promise<T> {
    const url = new URL(`${this.baseUrl}/webservice/rest/server.php`);
    url.searchParams.set("wstoken", this.token);
    url.searchParams.set("wsfunction", wsfunction);
    url.searchParams.set("moodlewsrestformat", "json");
    for (const [clave, valor] of Object.entries(parametros)) {
      url.searchParams.set(clave, String(valor));
    }

    const respuesta = await fetch(url, { cache: "no-store" });
    if (!respuesta.ok) {
      throw new Error(`Moodle ${wsfunction} respondio ${respuesta.status}`);
    }

    const datos = await respuesta.json();
    if (datos && typeof datos === "object" && "exception" in datos) {
      throw new Error(
        `Moodle ${wsfunction}: ${(datos as { message?: string }).message ?? "error"}`,
      );
    }
    return datos as T;
  }

  async obtenerCursoPorPrograma(_programaSlug: string): Promise<CursoLms | null> {
    throw new Error(
      "MoodleLmsProvider no esta habilitado en este hito. Use LMS_PROVIDER=local.",
    );
  }

  async obtenerProgreso(_userId: string, _cursoId: string): Promise<ProgresoLms> {
    throw new Error(
      "MoodleLmsProvider no esta habilitado en este hito. Use LMS_PROVIDER=local.",
    );
  }

  async marcarItem(): Promise<void> {
    throw new Error(
      "MoodleLmsProvider no esta habilitado en este hito. Use LMS_PROVIDER=local.",
    );
  }

  async matricular(): Promise<void> {
    throw new Error(
      "MoodleLmsProvider no esta habilitado en este hito. Use LMS_PROVIDER=local.",
    );
  }

  async estaMatriculado(): Promise<boolean> {
    throw new Error(
      "MoodleLmsProvider no esta habilitado en este hito. Use LMS_PROVIDER=local.",
    );
  }
}
