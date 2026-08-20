import { db } from "@/lib/db";
import { normalizar, parseJSON } from "@/lib/utils";
import type { AIProvider, Fuente, MensajeIA, RespuestaIA } from "./provider";

/**
 * DemoAIProvider
 * ---------------------------------------------------------------------------
 * Responde de forma DETERMINISTA usando exclusivamente los fragmentos
 * sembrados en FragmentoConocimiento. No genera texto libre: recupera los
 * fragmentos con mayor solapamiento lexico y los compone en una respuesta
 * estructurada citando su origen.
 *
 * Objetivo del MVP: "Preguntale a tu curso". La misma pregunta produce
 * siempre la misma respuesta, lo que hace la demo predecible y verificable.
 */

const MAX_FRAGMENTOS = 3;

/** Palabras vacias del espanol que no aportan a la recuperacion. */
const VACIAS = new Set([
  "que", "cual", "cuales", "como", "para", "por", "los", "las", "del", "una",
  "uno", "unos", "unas", "con", "sin", "sobre", "entre", "desde", "hasta",
  "este", "esta", "estos", "estas", "ese", "esa", "son", "ser", "hay", "the",
  "and", "mas", "muy", "pero", "porque", "cuando", "donde", "quien", "todo",
  "toda", "todos", "todas", "puede", "pueden", "debe", "deben", "tiene",
  "tienen", "hace", "haces", "dime", "explica", "explicame", "cuentame",
]);

function tokenizar(texto: string): string[] {
  return normalizar(texto)
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 2 && !VACIAS.has(t));
}

type FragmentoPuntuado = {
  titulo: string;
  referencia: string;
  tipo: Fuente["tipo"];
  contenido: string;
  puntaje: number;
};

export class DemoAIProvider implements AIProvider {
  readonly nombre = "demo";

  disponible(): boolean {
    return true;
  }

  async responder(
    pregunta: string,
    _historial: MensajeIA[],
    _contexto: { programaSlug?: string },
  ): Promise<RespuestaIA> {
    const tokens = tokenizar(pregunta);
    const fragmentos = await db.fragmentoConocimiento.findMany();

    const puntuados: FragmentoPuntuado[] = fragmentos
      .map((f) => {
        const palabras = parseJSON<string[]>(f.palabras, []);
        const indice = new Set([...palabras, ...tokenizar(f.titulo)]);

        // Solapamiento simple: coincidencia exacta vale 2, prefijo vale 1.
        let puntaje = 0;
        for (const token of tokens) {
          if (indice.has(token)) puntaje += 2;
          else if ([...indice].some((p) => p.startsWith(token) || token.startsWith(p))) {
            puntaje += 1;
          }
        }

        return {
          titulo: f.titulo,
          referencia: f.referencia,
          tipo: f.tipo as Fuente["tipo"],
          contenido: f.contenido,
          puntaje,
        };
      })
      .filter((f) => f.puntaje > 0)
      // Desempate por titulo: garantiza determinismo con puntajes iguales.
      .sort((a, b) => b.puntaje - a.puntaje || a.titulo.localeCompare(b.titulo))
      .slice(0, MAX_FRAGMENTOS);

    if (puntuados.length === 0) {
      return {
        contenido: SIN_RESULTADOS,
        fuentes: [],
        sugerencias: SUGERENCIAS_INICIALES,
        proveedor: this.nombre,
      };
    }

    return {
      contenido: componerRespuesta(pregunta, puntuados),
      fuentes: puntuados.map(({ titulo, referencia, tipo }) => ({
        titulo,
        referencia,
        tipo,
      })),
      sugerencias: sugerenciasDesde(puntuados),
      proveedor: this.nombre,
    };
  }
}

function componerRespuesta(
  pregunta: string,
  fragmentos: FragmentoPuntuado[],
): string {
  const principal = fragmentos[0];
  const complementarios = fragmentos.slice(1);

  const partes: string[] = [];
  partes.push(principal.contenido.trim());

  if (complementarios.length > 0) {
    partes.push(
      "**Para complementar**\n" +
        complementarios
          .map((f) => `- ${f.titulo}: ${primeraFrase(f.contenido)}`)
          .join("\n"),
    );
  }

  partes.push(
    "_Respuesta construida a partir del material del curso y del Observatorio disponibles en la plataforma. Consulte siempre la fuente oficial antes de aplicarla a un caso concreto._",
  );

  return partes.join("\n\n");
}

function primeraFrase(texto: string): string {
  const limpio = texto.replace(/\s+/g, " ").trim();
  const corte = limpio.indexOf(". ");
  const frase = corte > 40 ? limpio.slice(0, corte + 1) : limpio;
  return frase.length > 180 ? `${frase.slice(0, 177)}...` : frase;
}

function sugerenciasDesde(fragmentos: FragmentoPuntuado[]): string[] {
  const porTipo = fragmentos.map((f) => f.tipo);
  const sugerencias: string[] = [];

  if (porTipo.includes("curso")) {
    sugerencias.push("Damelo con un ejemplo aplicado a un caso colombiano");
  }
  if (porTipo.includes("normativa")) {
    sugerencias.push("Que obligaciones concretas impone esa regulacion");
  }
  if (porTipo.includes("observatorio")) {
    sugerencias.push("Que novedades recientes hay sobre este tema");
  }
  sugerencias.push("Resumelo en cinco puntos para repasar");

  return [...new Set(sugerencias)].slice(0, 3);
}

const SIN_RESULTADOS = `No encontre material en la plataforma que responda esa pregunta.

Justic-IA en modo demostracion responde unicamente con los contenidos cargados en ENCLAVE Formacion: el curso **Fundamentos de Inteligencia Artificial aplicada al Derecho**, las publicaciones del Observatorio Juridico y las guias de preparacion para concursos.

Pruebe reformulando la pregunta con terminos del curso, o elija una de las sugerencias.`;

export const SUGERENCIAS_INICIALES = [
  "Que es la debida diligencia algoritmica",
  "Como se protegen los datos personales en un despacho",
  "Que evalua el concurso de Juez Municipal",
];
