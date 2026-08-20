import type { AIProvider } from "./provider";
import { DemoAIProvider } from "./demo";
import { AnthropicAIProvider } from "./anthropic";

export * from "./provider";
export { SUGERENCIAS_INICIALES } from "./demo";

let instancia: AIProvider | null = null;

/**
 * Selecciona el proveedor segun AI_PROVIDER. Si el proveedor configurado no
 * esta disponible (por ejemplo falta la API key) se degrada al modo demo en
 * lugar de romper la pantalla: el prototipo nunca queda bloqueado.
 */
export function obtenerProveedorIA(): AIProvider {
  if (instancia) return instancia;

  const configurado = (process.env.AI_PROVIDER ?? "demo").toLowerCase();

  if (configurado === "anthropic") {
    const anthropic = new AnthropicAIProvider();
    if (anthropic.disponible()) {
      instancia = anthropic;
      return instancia;
    }
    console.warn(
      "[justic-ia] AI_PROVIDER=anthropic pero falta ANTHROPIC_API_KEY. Se usa el modo demo.",
    );
  }

  instancia = new DemoAIProvider();
  return instancia;
}
