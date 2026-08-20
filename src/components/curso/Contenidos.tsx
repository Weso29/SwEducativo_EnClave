"use client";

import { useState } from "react";
import { Aviso, Boton, Insignia } from "@/components/ui";
import {
  IconoCheck,
  IconoCheckCirculo,
  IconoJuego,
  IconoReloj,
} from "@/components/ui/Iconos";
import { cn } from "@/lib/utils";

/* ========================================================================== */
/* Leccion / Lectura                                                           */
/* ========================================================================== */

export function ContenidoTexto({ html }: { html: string }) {
  return <div className="prosa" dangerouslySetInnerHTML={{ __html: html }} />;
}

/* ========================================================================== */
/* Video                                                                       */
/* ========================================================================== */

type Capitulo = { tiempo: string; titulo: string };

export function ContenidoVideo({
  titulo,
  descripcion,
  duracion,
  capitulos = [],
  transcripcionDestacada,
}: {
  titulo: string;
  descripcion: string;
  duracion: string;
  capitulos?: Capitulo[];
  transcripcionDestacada?: string;
}) {
  const [reproduciendo, setReproduciendo] = useState(false);

  return (
    <div className="space-y-6">
      {/* Marcador audiovisual: el prototipo no integra streaming productivo. */}
      <div className="relative aspect-video overflow-hidden rounded-lg bg-marca-950">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(115deg, #fff 0 1px, transparent 1px 16px)",
          }}
        />

        <div className="relative flex h-full flex-col items-center justify-center px-6 text-center">
          {reproduciendo ? (
            <>
              <div className="flex items-center gap-1.5" aria-hidden="true">
                {[0, 1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className="w-1.5 rounded-full bg-acento-300"
                    style={{
                      height: `${16 + ((i * 13) % 26)}px`,
                      animation: `pulso-carga ${0.9 + i * 0.15}s ease-in-out infinite`,
                    }}
                  />
                ))}
              </div>
              <p className="mt-5 text-sm font-medium text-white">
                Reproduccion simulada
              </p>
              <p className="mt-1.5 max-w-md text-xs leading-relaxed text-marca-200">
                El prototipo no integra streaming productivo. En produccion este
                marcador se reemplaza por el reproductor real sin cambios en la
                pantalla.
              </p>
              <button
                type="button"
                onClick={() => setReproduciendo(false)}
                className="mt-4 rounded-md border border-white/30 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/10"
              >
                Detener
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setReproduciendo(true)}
                className="inline-flex size-16 items-center justify-center rounded-full bg-white/95 text-marca-900 transition-transform hover:scale-105"
                aria-label={`Reproducir: ${titulo}`}
              >
                <IconoJuego className="ml-1 size-6" />
              </button>
              <p className="mt-5 max-w-md font-display text-lg font-semibold text-white">
                {titulo}
              </p>
              <Insignia tono="oscuro" className="mt-3">
                <IconoReloj className="size-3.5" />
                {duracion}
              </Insignia>
            </>
          )}
        </div>
      </div>

      <p className="text-[15px] leading-relaxed text-neutro-700">{descripcion}</p>

      {capitulos.length > 0 ? (
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-neutro-400">
            Capitulos
          </h3>
          <ul className="mt-3 divide-y divide-neutro-100 rounded-lg border border-neutro-200 bg-white">
            {capitulos.map((c) => (
              <li key={c.tiempo} className="flex items-center gap-3 px-4 py-2.5">
                <span className="font-mono text-xs tabular-nums text-marca-600">
                  {c.tiempo}
                </span>
                <span className="text-sm text-neutro-700">{c.titulo}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {transcripcionDestacada ? (
        <blockquote className="border-l-[3px] border-acento-300 pl-4 text-[15px] italic leading-relaxed text-neutro-600">
          {transcripcionDestacada}
        </blockquote>
      ) : null}
    </div>
  );
}

/* ========================================================================== */
/* Actividad                                                                   */
/* ========================================================================== */

export function ContenidoActividad({
  instrucciones,
  pasos = [],
  criterios = [],
  entregable,
  nota,
  yaCompletada,
  onEntregar,
}: {
  instrucciones: string;
  pasos?: string[];
  criterios?: string[];
  entregable?: string;
  nota?: string;
  yaCompletada: boolean;
  onEntregar: (texto: string) => void;
}) {
  const [texto, setTexto] = useState("");
  const suficiente = texto.trim().length >= 40;

  return (
    <div className="space-y-6">
      <p className="text-[15px] leading-relaxed text-neutro-700">
        {instrucciones}
      </p>

      {pasos.length > 0 ? (
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-neutro-400">
            Pasos
          </h3>
          <ol className="mt-3 space-y-2.5">
            {pasos.map((p, i) => (
              <li key={p} className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-marca-100 text-[11px] font-bold text-marca-700">
                  {i + 1}
                </span>
                <span className="text-sm leading-relaxed text-neutro-700">{p}</span>
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      {criterios.length > 0 ? (
        <div className="rounded-lg border border-neutro-200 bg-neutro-50 p-5">
          <h3 className="text-sm font-semibold text-marca-900">
            Criterios de evaluacion
          </h3>
          <ul className="mt-3 space-y-2">
            {criterios.map((c) => (
              <li key={c} className="flex items-start gap-2.5">
                <IconoCheckCirculo className="mt-0.5 size-[18px] shrink-0 text-marca-400" />
                <span className="text-sm leading-relaxed text-neutro-600">{c}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {entregable ? (
        <p className="text-sm text-neutro-600">
          <span className="font-semibold text-marca-800">Entregable:</span>{" "}
          {entregable}
        </p>
      ) : null}

      {yaCompletada ? (
        <Aviso tono="exito" titulo="Actividad entregada">
          Su reflexion quedo registrada y la actividad cuenta como completada.
        </Aviso>
      ) : (
        <div className="rounded-lg border border-neutro-200 bg-white p-5">
          <label
            htmlFor="reflexion"
            className="block text-sm font-medium text-marca-900"
          >
            Su respuesta
          </label>
          <p className="mt-1 text-xs text-neutro-500">
            Redacte su analisis. Minimo 40 caracteres para poder entregar.
          </p>
          <textarea
            id="reflexion"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            rows={7}
            placeholder="Describa la tarea seleccionada, su frecuencia, el costo del error y su conclusion sobre la viabilidad..."
            className="mt-3 w-full resize-y rounded-md border border-neutro-300 px-3 py-2.5 text-sm placeholder:text-neutro-400 focus:border-marca-500"
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <span
              className={cn(
                "text-xs tabular-nums",
                suficiente ? "text-exito-600" : "text-neutro-400",
              )}
            >
              {texto.trim().length} caracteres
            </span>
            <Boton
              type="button"
              disabled={!suficiente}
              onClick={() => onEntregar(texto)}
            >
              Entregar actividad
            </Boton>
          </div>
        </div>
      )}

      {nota ? (
        <p className="border-t border-neutro-200 pt-4 text-xs leading-relaxed text-neutro-400">
          {nota}
        </p>
      ) : null}
    </div>
  );
}

/* ========================================================================== */
/* Cuestionario                                                                */
/* ========================================================================== */

export type PreguntaCuestionario = {
  id: string;
  enunciado: string;
  opciones: { id: string; texto: string }[];
  respuesta: string;
  explicacion: string;
};

export function ContenidoCuestionario({
  preguntas,
  puntajeAprobacion,
  yaCompletado,
  onFinalizar,
}: {
  preguntas: PreguntaCuestionario[];
  puntajeAprobacion: number;
  yaCompletado: boolean;
  onFinalizar: (puntaje: number) => void;
}) {
  const [respuestas, setRespuestas] = useState<Record<string, string>>({});
  const [corregido, setCorregido] = useState(false);

  const respondidas = Object.keys(respuestas).length;
  const todasRespondidas = respondidas === preguntas.length;

  const correctas = preguntas.filter(
    (p) => respuestas[p.id] === p.respuesta,
  ).length;
  const puntaje = Math.round((correctas / preguntas.length) * 100);
  const aprobado = puntaje >= puntajeAprobacion;

  function corregir() {
    setCorregido(true);
    onFinalizar(puntaje);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function reintentar() {
    setRespuestas({});
    setCorregido(false);
  }

  return (
    <div className="space-y-6">
      {corregido ? (
        <div
          className={cn(
            "rounded-lg border p-6 text-center",
            aprobado
              ? "border-exito-100 bg-exito-50"
              : "border-alerta-100 bg-alerta-50",
          )}
        >
          <p
            className={cn(
              "font-display text-5xl font-bold tabular-nums",
              aprobado ? "text-exito-700" : "text-alerta-600",
            )}
          >
            {puntaje}
          </p>
          <p className="mt-1 text-sm font-medium text-neutro-600">
            {correctas} de {preguntas.length} respuestas correctas
          </p>
          <p
            className={cn(
              "mt-3 text-sm font-semibold",
              aprobado ? "text-exito-700" : "text-alerta-600",
            )}
          >
            {aprobado
              ? "Aprobado. El modulo queda registrado como completado."
              : `No alcanzo el minimo de ${puntajeAprobacion} puntos. Revise las explicaciones y vuelva a intentarlo.`}
          </p>
          {!aprobado ? (
            <Boton variante="secundario" onClick={reintentar} className="mt-4">
              Reintentar
            </Boton>
          ) : null}
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-neutro-200 bg-neutro-50 px-5 py-3.5">
          <p className="text-sm text-neutro-600">
            {preguntas.length} preguntas - se aprueba con {puntajeAprobacion}{" "}
            puntos
          </p>
          <p className="text-sm font-medium tabular-nums text-marca-800">
            {respondidas}/{preguntas.length} respondidas
          </p>
        </div>
      )}

      <ol className="space-y-5">
        {preguntas.map((pregunta, indice) => {
          const elegida = respuestas[pregunta.id];
          const acierto = elegida === pregunta.respuesta;

          return (
            <li
              key={pregunta.id}
              className="rounded-lg border border-neutro-200 bg-white p-5"
            >
              <div className="flex items-start gap-3">
                <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-marca-100 text-xs font-bold text-marca-700">
                  {indice + 1}
                </span>
                <p className="text-[15px] font-medium leading-relaxed text-marca-900">
                  {pregunta.enunciado}
                </p>
              </div>

              <div className="mt-4 space-y-2 pl-9">
                {pregunta.opciones.map((opcion) => {
                  const seleccionada = elegida === opcion.id;
                  const esCorrecta = opcion.id === pregunta.respuesta;

                  let estilo =
                    "border-neutro-200 bg-white hover:border-marca-300";
                  if (corregido) {
                    if (esCorrecta)
                      estilo = "border-exito-500 bg-exito-50";
                    else if (seleccionada)
                      estilo = "border-peligro-500 bg-peligro-50";
                    else estilo = "border-neutro-200 bg-white opacity-60";
                  } else if (seleccionada) {
                    estilo = "border-marca-600 bg-marca-50";
                  }

                  return (
                    <label
                      key={opcion.id}
                      className={cn(
                        "flex cursor-pointer items-start gap-3 rounded-md border p-3 transition-colors",
                        estilo,
                        corregido && "cursor-default",
                      )}
                    >
                      <input
                        type="radio"
                        name={pregunta.id}
                        value={opcion.id}
                        checked={seleccionada}
                        disabled={corregido}
                        onChange={() =>
                          setRespuestas((r) => ({ ...r, [pregunta.id]: opcion.id }))
                        }
                        className="mt-0.5 size-4 shrink-0 accent-[var(--color-marca-700)]"
                      />
                      <span className="text-sm leading-relaxed text-neutro-700">
                        {opcion.texto}
                      </span>
                      {corregido && esCorrecta ? (
                        <IconoCheck className="ml-auto mt-0.5 size-4 shrink-0 text-exito-600" />
                      ) : null}
                    </label>
                  );
                })}
              </div>

              {corregido ? (
                <div
                  className={cn(
                    "mt-4 ml-9 rounded-md border-l-[3px] p-3.5",
                    acierto
                      ? "border-exito-500 bg-exito-50"
                      : "border-peligro-500 bg-peligro-50",
                  )}
                >
                  <p
                    className={cn(
                      "text-xs font-semibold uppercase tracking-wide",
                      acierto ? "text-exito-700" : "text-peligro-600",
                    )}
                  >
                    {acierto ? "Correcto" : "Incorrecto"}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-neutro-700">
                    {pregunta.explicacion}
                  </p>
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>

      {!corregido ? (
        <div className="flex justify-end">
          <Boton
            tamano="lg"
            disabled={!todasRespondidas}
            onClick={corregir}
            title={
              todasRespondidas ? undefined : "Responda todas las preguntas"
            }
          >
            Calificar cuestionario
          </Boton>
        </div>
      ) : null}

      {yaCompletado && !corregido ? (
        <Aviso tono="exito">
          Ya aprobo este cuestionario anteriormente. Puede volver a responderlo
          para repasar.
        </Aviso>
      ) : null}
    </div>
  );
}
