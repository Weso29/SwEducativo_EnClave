/**
 * Contrato de proveedor de IA para Justic-IA.
 * ---------------------------------------------------------------------------
 * La UI y las rutas de servidor solo conocen esta interfaz. Cambiar de modo
 * demo a un modelo real es cambiar la variable AI_PROVIDER y registrar una
 * implementacion en obtenerProveedorIA(); ninguna pantalla se modifica.
 */

export type Fuente = {
  titulo: string;
  referencia: string;
  tipo: "curso" | "observatorio" | "normativa";
};

export type MensajeIA = {
  rol: "usuario" | "asistente";
  contenido: string;
};

export type RespuestaIA = {
  contenido: string;
  fuentes: Fuente[];
  /** Preguntas sugeridas para continuar la conversacion. */
  sugerencias: string[];
  /** Identifica de donde salio la respuesta en la UI y en los logs. */
  proveedor: string;
};

export interface AIProvider {
  readonly nombre: string;
  /** true cuando el proveedor puede atender peticiones (p. ej. hay API key). */
  disponible(): boolean;
  responder(
    pregunta: string,
    historial: MensajeIA[],
    contexto: { programaSlug?: string },
  ): Promise<RespuestaIA>;
}
