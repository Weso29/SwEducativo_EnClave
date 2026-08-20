import { db } from "@/lib/db";
import { parseJSON } from "@/lib/utils";
import type { AIProvider, Fuente, MensajeIA, RespuestaIA } from "./provider";

/**
 * Proveedor real contra la API de Anthropic.
 * ---------------------------------------------------------------------------
 * Queda cableado y listo, pero inactivo mientras no exista ANTHROPIC_API_KEY:
 * obtenerProveedorIA() cae al modo demo automaticamente. Se implementa con
 * fetch directo para no anadir dependencias al prototipo.
 *
 * Mantiene el mismo contrato de recuperacion que el modo demo: se acota el
 * contexto a los fragmentos de la plataforma y se exige citar la fuente.
 */

const MODELO_POR_DEFECTO = "claude-sonnet-5";
const MAX_FRAGMENTOS = 6;

const SISTEMA = `Eres Justic-IA, el asistente de estudio de la plataforma ENCLAVE Formacion.

Reglas:
- Responde unicamente con el material entregado en <contexto>. Si el contexto no alcanza, dilo con claridad.
- Escribe en espanol de Colombia, con lenguaje juridico preciso y parrafos breves.
- No afirmes que una sentencia, norma o dato es real si no aparece en el contexto.
- Cierra recordando que la respuesta tiene fines educativos y no sustituye asesoria juridica.`;

export class AnthropicAIProvider implements AIProvider {
  readonly nombre = "anthropic";

  disponible(): boolean {
    return Boolean(process.env.ANTHROPIC_API_KEY);
  }

  async responder(
    pregunta: string,
    historial: MensajeIA[],
    _contexto: { programaSlug?: string },
  ): Promise<RespuestaIA> {
    const fragmentos = await db.fragmentoConocimiento.findMany({
      take: MAX_FRAGMENTOS,
    });

    const contexto = fragmentos
      .map(
        (f) =>
          `<fragmento titulo="${f.titulo}" referencia="${f.referencia}">\n${f.contenido}\n</fragmento>`,
      )
      .join("\n\n");

    const mensajes = [
      ...historial.slice(-6).map((m) => ({
        role: m.rol === "usuario" ? ("user" as const) : ("assistant" as const),
        content: m.contenido,
      })),
      {
        role: "user" as const,
        content: `<contexto>\n${contexto}\n</contexto>\n\nPregunta: ${pregunta}`,
      },
    ];

    const respuesta = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY as string,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: process.env.AI_MODEL ?? MODELO_POR_DEFECTO,
        max_tokens: 1024,
        system: SISTEMA,
        messages: mensajes,
      }),
    });

    if (!respuesta.ok) {
      throw new Error(
        `Anthropic respondio ${respuesta.status}: ${await respuesta.text()}`,
      );
    }

    const datos = (await respuesta.json()) as {
      content: Array<{ type: string; text?: string }>;
    };

    const contenido = datos.content
      .filter((b) => b.type === "text")
      .map((b) => b.text ?? "")
      .join("\n")
      .trim();

    const fuentes: Fuente[] = fragmentos.map((f) => ({
      titulo: f.titulo,
      referencia: f.referencia,
      tipo: f.tipo as Fuente["tipo"],
    }));

    return {
      contenido,
      fuentes,
      sugerencias: parseJSON<string[]>(null, [
        "Damelo con un ejemplo aplicado",
        "Resumelo en cinco puntos para repasar",
      ]),
      proveedor: this.nombre,
    };
  }
}
