"use client";

import { useEffect, useMemo, useState } from "react";
import { Aviso, Boton, Insignia, Tarjeta } from "@/components/ui";
import {
  IconoAlerta,
  IconoCheck,
  IconoFlechaDerecha,
  IconoFlechaIzquierda,
  IconoReloj,
} from "@/components/ui/Iconos";
import { cn, formatoDuracion } from "@/lib/utils";

export type PreguntaVista = {
  id: string;
  enunciado: string;
  competenciaNombre: string;
  opciones: { id: string; texto: string }[];
};

/**
 * Motor de cuestionario compartido por el diagnostico y el simulacro.
 * El cronometro solo se activa cuando se pasa `minutos`.
 */
export function Cuestionario({
  preguntas,
  minutos,
  titulo,
  etiquetaEnvio,
  onEnviar,
}: {
  preguntas: PreguntaVista[];
  minutos?: number;
  titulo: string;
  etiquetaEnvio: string;
  onEnviar: (
    respuestas: { preguntaId: string; opcionId: string }[],
    segundos: number,
  ) => Promise<{ ok: boolean; destino?: string; error?: string }>;
}) {
  const [indice, setIndice] = useState(0);
  const [respuestas, setRespuestas] = useState<Record<string, string>>({});
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmando, setConfirmando] = useState(false);

  const totalSegundos = minutos ? minutos * 60 : null;
  const [restante, setRestante] = useState(totalSegundos ?? 0);
  const [inicio] = useState(() => Date.now());

  const pregunta = preguntas[indice];
  const respondidas = Object.keys(respuestas).length;
  const completo = respondidas === preguntas.length;

  const enviar = useMemo(
    () => (forzado = false) => {
      if (!forzado && !completo) {
        setConfirmando(true);
        return;
      }
      setConfirmando(false);
      const segundos = Math.round((Date.now() - inicio) / 1000);
      const lista = Object.entries(respuestas).map(([preguntaId, opcionId]) => ({
        preguntaId,
        opcionId,
      }));

      setEnviando(true);
      setError(null);
      void onEnviar(lista, segundos)
        .then((resultado) => {
          if (!resultado.ok) {
            setError(resultado.error ?? "No fue posible registrar sus respuestas.");
            return;
          }
          if (resultado.destino) {
            window.location.assign(resultado.destino);
            return;
          }
          setError("La calificacion se guardo, pero no fue posible abrir el resultado.");
        })
        .catch(() => {
          setError("No fue posible registrar sus respuestas. Intente de nuevo.");
        })
        .finally(() => setEnviando(false));
    },
    [completo, inicio, respuestas, onEnviar],
  );

  // Cronometro: al agotarse se envia automaticamente lo respondido.
  useEffect(() => {
    if (totalSegundos === null) return;

    const id = setInterval(() => {
      setRestante((valor) => {
        if (valor <= 1) {
          clearInterval(id);
          enviar(true);
          return 0;
        }
        return valor - 1;
      });
    }, 1000);

    return () => clearInterval(id);
  }, [totalSegundos, enviar]);

  if (!pregunta) return null;

  const critico = totalSegundos !== null && restante <= 60;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_260px] lg:items-start">
      <div className="min-w-0">
        {/* En movil el panel lateral queda debajo de la pregunta, asi que el
            cronometro se repite arriba y fijo: durante una prueba con tiempo
            debe estar siempre a la vista. */}
        {totalSegundos !== null ? (
          <div
            className={cn(
              "sticky top-16 z-20 mb-4 flex items-center justify-between gap-3 rounded-lg border px-4 py-2.5 lg:hidden",
              critico
                ? "border-peligro-500 bg-peligro-50"
                : "border-neutro-200 bg-white",
            )}
          >
            <span className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-neutro-500">
              <IconoReloj className="size-4" />
              Restante
            </span>
            <span
              className={cn(
                "font-display text-xl font-bold tabular-nums",
                critico ? "text-peligro-600" : "text-marca-900",
              )}
            >
              {formatoDuracion(restante)}
            </span>
            <span className="text-xs tabular-nums text-neutro-500">
              {respondidas}/{preguntas.length}
            </span>
          </div>
        ) : null}

        {error ? (
          <Aviso tono="peligro" className="mb-5">
            {error}
          </Aviso>
        ) : null}

        {confirmando ? (
          <Aviso tono="alerta" titulo="Quedan preguntas sin responder" className="mb-5">
            <p>
              Ha respondido {respondidas} de {preguntas.length}. Las preguntas sin
              responder se califican como incorrectas.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Boton tamano="sm" onClick={() => enviar(true)} disabled={enviando}>
                Enviar de todos modos
              </Boton>
              <Boton
                tamano="sm"
                variante="secundario"
                onClick={() => setConfirmando(false)}
              >
                Seguir respondiendo
              </Boton>
            </div>
          </Aviso>
        ) : null}

        <Tarjeta className="p-5 sm:p-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <Insignia tono="marca">{pregunta.competenciaNombre}</Insignia>
            <span className="text-sm font-medium tabular-nums text-neutro-500">
              Pregunta {indice + 1} de {preguntas.length}
            </span>
          </div>

          <p className="text-[17px] font-medium leading-relaxed text-marca-900">
            {pregunta.enunciado}
          </p>

          <div className="mt-6 space-y-2.5">
            {pregunta.opciones.map((opcion) => {
              const elegida = respuestas[pregunta.id] === opcion.id;
              return (
                <label
                  key={opcion.id}
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors",
                    elegida
                      ? "border-marca-600 bg-marca-50"
                      : "border-neutro-200 bg-white hover:border-marca-300",
                  )}
                >
                  <input
                    type="radio"
                    name={pregunta.id}
                    value={opcion.id}
                    checked={elegida}
                    onChange={() =>
                      setRespuestas((r) => ({ ...r, [pregunta.id]: opcion.id }))
                    }
                    className="mt-0.5 size-4 shrink-0 accent-[var(--color-marca-700)]"
                  />
                  <span className="text-[15px] leading-relaxed text-neutro-700">
                    {opcion.texto}
                  </span>
                </label>
              );
            })}
          </div>

          <div className="mt-7 flex items-center justify-between gap-3 border-t border-neutro-200 pt-5">
            <Boton
              variante="secundario"
              onClick={() => setIndice((i) => Math.max(0, i - 1))}
              disabled={indice === 0}
            >
              <IconoFlechaIzquierda className="size-[18px]" />
              Anterior
            </Boton>

            {indice < preguntas.length - 1 ? (
              <Boton onClick={() => setIndice((i) => i + 1)}>
                Siguiente
                <IconoFlechaDerecha className="size-[18px]" />
              </Boton>
            ) : (
              <Boton
                variante="acento"
                onClick={() => enviar()}
                disabled={enviando}
              >
                {enviando ? "Calificando..." : etiquetaEnvio}
                {!enviando ? <IconoCheck className="size-[18px]" /> : null}
              </Boton>
            )}
          </div>
        </Tarjeta>
      </div>

      {/* ------------------------------------------------- Panel de control */}
      <aside className="space-y-5 lg:sticky lg:top-6">
        {totalSegundos !== null ? (
          <Tarjeta
            className={cn(
              "p-5 text-center",
              critico && "border-peligro-500 bg-peligro-50",
            )}
          >
            <div className="flex items-center justify-center gap-2 text-neutro-500">
              <IconoReloj className="size-4" />
              <span className="text-xs font-semibold uppercase tracking-wide">
                Tiempo restante
              </span>
            </div>
            <p
              className={cn(
                "mt-2 font-display text-4xl font-bold tabular-nums",
                critico ? "text-peligro-600" : "text-marca-900",
              )}
              role="timer"
              aria-live={critico ? "assertive" : "off"}
            >
              {formatoDuracion(restante)}
            </p>
            {critico ? (
              <p className="mt-2 flex items-center justify-center gap-1.5 text-xs font-medium text-peligro-600">
                <IconoAlerta className="size-3.5" />
                Se enviara automaticamente
              </p>
            ) : null}
          </Tarjeta>
        ) : null}

        <Tarjeta className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutro-400">
            {titulo}
          </p>
          <p className="mt-2 text-sm text-neutro-600">
            <span className="font-semibold tabular-nums text-marca-900">
              {respondidas}
            </span>{" "}
            de {preguntas.length} respondidas
          </p>

          <div className="mt-4 grid grid-cols-5 gap-1.5">
            {preguntas.map((p, i) => {
              const respondida = Boolean(respuestas[p.id]);
              const actual = i === indice;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setIndice(i)}
                  aria-label={`Ir a la pregunta ${i + 1}${respondida ? " (respondida)" : ""}`}
                  aria-current={actual ? "true" : undefined}
                  className={cn(
                    "flex aspect-square items-center justify-center rounded-md border text-xs font-semibold tabular-nums transition-colors",
                    actual
                      ? "border-marca-700 bg-marca-700 text-white"
                      : respondida
                        ? "border-exito-500 bg-exito-50 text-exito-700"
                        : "border-neutro-300 bg-white text-neutro-400 hover:border-neutro-400",
                  )}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>

          <Boton
            className="mt-5 w-full"
            variante={completo ? "acento" : "secundario"}
            onClick={() => enviar()}
            disabled={enviando}
          >
            {enviando ? "Calificando..." : etiquetaEnvio}
          </Boton>
        </Tarjeta>
      </aside>
    </div>
  );
}
