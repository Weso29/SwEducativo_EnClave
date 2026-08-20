import type { LmsProvider } from "./provider";
import { LocalLmsProvider } from "./local";
import { MoodleLmsProvider } from "./moodle";

export * from "./provider";

let instancia: LmsProvider | null = null;

export function obtenerLms(): LmsProvider {
  if (instancia) return instancia;

  const configurado = (process.env.LMS_PROVIDER ?? "local").toLowerCase();
  instancia =
    configurado === "moodle" ? new MoodleLmsProvider() : new LocalLmsProvider();

  return instancia;
}
