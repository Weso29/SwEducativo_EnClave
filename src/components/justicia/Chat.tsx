"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Aviso, Boton, Insignia, Tarjeta } from "@/components/ui";
import {
  IconoChispa,
  IconoDocumento,
  IconoEnviar,
  IconoUsuario,
} from "@/components/ui/Iconos";
import { preguntarAJusticIA } from "@/lib/acciones/justicia";
import type { Fuente } from "@/lib/ai/provider";
import { cn } from "@/lib/utils";

type Mensaje = {
  rol: "usuario" | "asistente";
  contenido: string;
  fuentes?: Fuente[];
};

const TONO_FUENTE: Record<Fuente["tipo"], "marca" | "info" | "acento"> = {
  curso: "marca",
  observatorio: "info",
  normativa: "acento",
};

/** Renderiza el subconjunto de Markdown que produce el proveedor demo. */
function contenidoEnriquecido(texto: string) {
  return texto.split("\n").map((linea, i) => {
    if (!linea.trim()) return <div key={i} className="h-2" />;

    const conNegritas = linea.split(/(\*\*[^*]+\*\*)/g).map((parte, j) =>
      parte.startsWith("**") && parte.endsWith("**") ? (
        <strong key={j} className="font-semibold text-marca-900">
          {parte.slice(2, -2)}
        </strong>
      ) : (
        <span key={j}>{parte.replace(/^_|_$/g, "")}</span>
      ),
    );

    if (linea.startsWith("- ")) {
      return (
        <div key={i} className="flex gap-2 pl-1">
          <span className="mt-[9px] size-1 shrink-0 rounded-full bg-neutro-400" />
          <span>{conNegritas}</span>
        </div>
      );
    }

    if (linea.startsWith("_") && linea.endsWith("_")) {
      return (
        <p key={i} className="mt-1 text-xs italic text-neutro-500">
          {linea.slice(1, -1)}
        </p>
      );
    }

    return <p key={i}>{conNegritas}</p>;
  });
}

export function ChatJusticIA({
  sugerenciasIniciales,
  proveedorInicial,
}: {
  sugerenciasIniciales: string[];
  proveedorInicial: string;
}) {
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [sugerencias, setSugerencias] = useState(sugerenciasIniciales);
  const [entrada, setEntrada] = useState("");
  const [conversacionId, setConversacionId] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [pendiente, iniciar] = useTransition();
  const finRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    finRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [mensajes, pendiente]);

  function enviar(texto: string) {
    const pregunta = texto.trim();
    if (!pregunta || pendiente) return;

    setError(null);
    setEntrada("");
    setMensajes((m) => [...m, { rol: "usuario", contenido: pregunta }]);

    iniciar(async () => {
      const respuesta = await preguntarAJusticIA(pregunta, conversacionId);

      if (!respuesta.ok) {
        setError(respuesta.error ?? "No fue posible obtener una respuesta.");
        return;
      }

      setConversacionId(respuesta.conversacionId);
      setMensajes((m) => [
        ...m,
        {
          rol: "asistente",
          contenido: respuesta.contenido ?? "",
          fuentes: respuesta.fuentes,
        },
      ]);
      if (respuesta.sugerencias?.length) setSugerencias(respuesta.sugerencias);
    });
  }

  return (
    <Tarjeta className="flex h-[min(72vh,760px)] flex-col overflow-hidden">
      {/* ------------------------------------------------------- Cabecera */}
      <div className="flex shrink-0 items-center gap-3 border-b border-neutro-200 bg-neutro-50 px-5 py-3.5">
        <span className="inline-flex size-8 items-center justify-center rounded-md bg-marca-700 text-white">
          <IconoChispa className="size-[18px]" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-marca-900">Justic-IA · ENCLAVE</p>
          <p className="text-xs text-neutro-500">Asistente educativo con fuentes</p>
        </div>
        <Insignia
          tono={proveedorInicial === "demo" ? "neutro" : "exito"}
          className="ml-auto"
        >
          {proveedorInicial === "demo" ? "Base controlada" : "Modelo conectado"}
        </Insignia>
      </div>

      {/* -------------------------------------------------------- Mensajes */}
      <div className="flex-1 overflow-y-auto px-5 py-6">
        {mensajes.length === 0 ? (
          <div className="mx-auto flex max-w-md flex-col items-center py-8 text-center">
            <span className="inline-flex size-14 items-center justify-center rounded-full bg-marca-50 text-marca-600">
              <IconoChispa className="size-7" />
            </span>
            <h2 className="mt-4 font-display text-xl font-semibold text-marca-900">
              ¿Qué quiere estudiar hoy?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-neutro-600">
              Justic-IA responde con el material de sus programas y del
              Observatorio, y le muestra siempre las fuentes que utilizo.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {mensajes.map((mensaje, i) =>
              mensaje.rol === "usuario" ? (
                <div key={i} className="flex justify-end gap-3">
                  <p className="max-w-[85%] rounded-lg rounded-br-sm bg-marca-700 px-4 py-2.5 text-sm leading-relaxed text-white">
                    {mensaje.contenido}
                  </p>
                  <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-neutro-200 text-neutro-500">
                    <IconoUsuario className="size-4" />
                  </span>
                </div>
              ) : (
                <div key={i} className="flex gap-3">
                  <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-marca-700 text-white">
                    <IconoChispa className="size-4" />
                  </span>
                  <div className="min-w-0 max-w-[92%]">
                    <div className="space-y-1 rounded-lg rounded-bl-sm bg-neutro-100 px-4 py-3 text-sm leading-relaxed text-neutro-700">
                      {contenidoEnriquecido(mensaje.contenido)}
                    </div>

                    {mensaje.fuentes && mensaje.fuentes.length > 0 ? (
                      <div className="mt-2.5 rounded-md border border-neutro-200 bg-white p-3">
                        <p className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-neutro-400">
                          <IconoDocumento className="size-3.5" />
                          Fuentes utilizadas
                        </p>
                        <ul className="mt-2 space-y-1.5">
                          {mensaje.fuentes.map((f, j) => (
                            <li key={j} className="flex flex-wrap items-center gap-2">
                              <Insignia tono={TONO_FUENTE[f.tipo] ?? "neutro"}>
                                {f.tipo}
                              </Insignia>
                              <span className="text-xs text-neutro-600">
                                {f.referencia}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                </div>
              ),
            )}

            {pendiente ? (
              <div className="flex gap-3">
                <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-marca-700 text-white">
                  <IconoChispa className="size-4" />
                </span>
                <div className="flex items-center gap-1.5 rounded-lg rounded-bl-sm bg-neutro-100 px-4 py-3.5">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="size-1.5 rounded-full bg-neutro-400"
                      style={{
                        animation: `pulso-carga 1.2s ease-in-out ${i * 0.18}s infinite`,
                      }}
                    />
                  ))}
                  <span className="sr-only">Justic-IA esta redactando</span>
                </div>
              </div>
            ) : null}
          </div>
        )}

        <div ref={finRef} />
      </div>

      {/* ---------------------------------------------------- Composicion */}
      <div className="shrink-0 border-t border-neutro-200 bg-white p-4">
        {error ? (
          <Aviso tono="peligro" className="mb-3">
            {error}
          </Aviso>
        ) : null}

        {sugerencias.length > 0 && !pendiente ? (
          <div className="tabla-scroll -mx-1 mb-3 px-1 pb-1">
            <div className="flex gap-2">
              {sugerencias.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => enviar(s)}
                  className="shrink-0 rounded-full border border-neutro-300 bg-white px-3 py-1.5 text-xs font-medium text-neutro-600 transition-colors hover:border-marca-400 hover:text-marca-700"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            enviar(entrada);
          }}
          className="flex items-end gap-2"
        >
          <label htmlFor="pregunta" className="sr-only">
            Escriba su pregunta
          </label>
          <textarea
            id="pregunta"
            value={entrada}
            onChange={(e) => setEntrada(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                enviar(entrada);
              }
            }}
            rows={1}
            maxLength={1000}
            placeholder="Escriba su pregunta sobre el material del curso..."
            className="max-h-32 min-h-[44px] flex-1 resize-none rounded-md border border-neutro-300 px-3 py-2.5 text-sm placeholder:text-neutro-400 focus:border-marca-500"
          />
          <Boton
            type="submit"
            disabled={pendiente || entrada.trim().length === 0}
            aria-label="Enviar pregunta"
            className={cn("shrink-0", pendiente && "opacity-60")}
          >
            <IconoEnviar className="size-[18px]" />
            <span className="hidden sm:inline">Enviar</span>
          </Boton>
        </form>

        <p className="mt-2.5 text-[11px] leading-relaxed text-neutro-500">
          Justic-IA es una herramienta de estudio. Sus respuestas tienen fines
          educativos, se construyen con el material de la plataforma y no
          constituyen asesoria juridica. Verifique siempre en la fuente oficial.
        </p>
      </div>
    </Tarjeta>
  );
}
