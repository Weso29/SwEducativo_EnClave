import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requerirUsuario } from "@/lib/auth/session";
import { EncabezadoPagina } from "@/components/app/EncabezadoPagina";
import {
  BotonEnlace,
  Insignia,
  Tarjeta,
  TarjetaCabecera,
} from "@/components/ui";
import { BarraCompetencia } from "@/components/concursos/MedidorIPC";
import { IconoCheck, IconoCerrar, IconoReloj } from "@/components/ui/Iconos";
import type { ResultadoCompetencia } from "@/lib/ipc";
import { cn, formatoDuracion, formatoFecha, parseJSON } from "@/lib/utils";

export const metadata: Metadata = { title: "Resultado del simulacro" };
export const dynamic = "force-dynamic";

export default async function PaginaResultadoSimulacro({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const usuario = await requerirUsuario();

  const intento = await db.intentoSimulacro.findUnique({
    where: { id },
    include: {
      cargo: {
        include: {
          convocatoria: { include: { entidad: true } },
          preguntas: true,
        },
      },
    },
  });

  if (!intento || intento.userId !== usuario.id) notFound();

  const respuestas = parseJSON<{ preguntaId: string; opcionId: string }[]>(
    intento.respuestas,
    [],
  );
  const mapaRespuestas = new Map(
    respuestas.map((r) => [r.preguntaId, r.opcionId]),
  );

  const competencias = parseJSON<ResultadoCompetencia[]>(
    intento.porCompetencia,
    [],
  );

  // Solo las preguntas efectivamente presentadas, en el orden del intento.
  const presentadas = respuestas
    .map((r) => intento.cargo.preguntas.find((p) => p.id === r.preguntaId))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const aprobado = intento.puntaje >= 70;

  return (
    <>
      <EncabezadoPagina
        volver={{ href: "/simulacro", etiqueta: "Simulacros" }}
        sobretitulo={`${intento.cargo.convocatoria.entidad.nombre} - ${intento.cargo.nombre}`}
        titulo="Resultado del simulacro"
        descripcion={formatoFecha(intento.creadoEn)}
      />

      {/* --------------------------------------------------------- Resumen */}
      <Tarjeta className="mb-6">
        <div className="grid gap-6 p-6 sm:grid-cols-4 sm:p-8">
          <div className="sm:col-span-1">
            <p className="text-xs font-medium uppercase tracking-wide text-neutro-400">
              Puntaje
            </p>
            <p
              className={cn(
                "mt-1 font-display text-5xl font-bold tabular-nums",
                aprobado ? "text-exito-700" : "text-alerta-600",
              )}
            >
              {intento.puntaje}
            </p>
            <Insignia tono={aprobado ? "exito" : "alerta"} className="mt-2">
              {aprobado ? "Por encima del umbral" : "Bajo el umbral de 70"}
            </Insignia>
          </div>

          <dl className="grid grid-cols-3 gap-4 sm:col-span-3">
            {[
              {
                k: "Respuestas correctas",
                v: `${intento.correctas}/${intento.total}`,
              },
              {
                k: "Tiempo empleado",
                v: formatoDuracion(intento.segundosUsados),
              },
              {
                k: "Promedio por pregunta",
                v: `${Math.round(intento.segundosUsados / Math.max(1, intento.total))} s`,
              },
            ].map((d) => (
              <div key={d.k} className="flex flex-col-reverse">
                <dt className="mt-1 text-xs uppercase tracking-wide text-neutro-400">
                  {d.k}
                </dt>
                <dd className="font-display text-2xl font-bold tabular-nums text-marca-900">
                  {d.v}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutro-200 bg-neutro-50 px-6 py-4">
          <p className="flex items-center gap-1.5 text-sm text-neutro-600">
            <IconoReloj className="size-4 text-neutro-400" />
            Revise las explicaciones antes de repetir la practica.
          </p>
          <div className="flex flex-wrap gap-2">
            <BotonEnlace
              href={`/simulacro/${intento.cargo.slug}`}
              variante="secundario"
            >
              Repetir simulacro
            </BotonEnlace>
            <BotonEnlace href="/ruta-al-cargo">Ver mi ruta</BotonEnlace>
          </div>
        </div>
      </Tarjeta>

      <div className="grid gap-6 lg:grid-cols-[1fr_300px] lg:items-start">
        {/* ------------------------------------------ Revision de respuestas */}
        <Tarjeta className="min-w-0">
          <TarjetaCabecera
            titulo="Revision de respuestas"
            descripcion="Cada pregunta con su explicacion"
          />
          <ol className="divide-y divide-neutro-200">
            {presentadas.map((pregunta, indice) => {
              const elegida = mapaRespuestas.get(pregunta.id);
              const acierto = elegida === pregunta.respuesta;
              const opciones = parseJSON<{ id: string; texto: string }[]>(
                pregunta.opciones,
                [],
              );

              return (
                <li key={pregunta.id} className="p-5">
                  <div className="flex items-start gap-3">
                    <span
                      className={cn(
                        "inline-flex size-6 shrink-0 items-center justify-center rounded-full",
                        acierto
                          ? "bg-exito-500 text-white"
                          : "bg-peligro-500 text-white",
                      )}
                    >
                      {acierto ? (
                        <IconoCheck className="size-3.5" />
                      ) : (
                        <IconoCerrar className="size-3.5" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-neutro-400">
                        Pregunta {indice + 1}
                      </p>
                      <p className="mt-1 text-[15px] font-medium leading-relaxed text-marca-900">
                        {pregunta.enunciado}
                      </p>
                    </div>
                  </div>

                  <ul className="mt-4 space-y-1.5 pl-9">
                    {opciones.map((opcion) => {
                      const esCorrecta = opcion.id === pregunta.respuesta;
                      const fueElegida = opcion.id === elegida;

                      return (
                        <li
                          key={opcion.id}
                          className={cn(
                            "flex items-start gap-2.5 rounded-md border px-3 py-2 text-sm",
                            esCorrecta
                              ? "border-exito-500 bg-exito-50 text-exito-700"
                              : fueElegida
                                ? "border-peligro-500 bg-peligro-50 text-peligro-600"
                                : "border-neutro-200 bg-white text-neutro-500",
                          )}
                        >
                          <span className="leading-relaxed">{opcion.texto}</span>
                          {esCorrecta ? (
                            <span className="ml-auto shrink-0 text-[11px] font-semibold uppercase">
                              Correcta
                            </span>
                          ) : fueElegida ? (
                            <span className="ml-auto shrink-0 text-[11px] font-semibold uppercase">
                              Su respuesta
                            </span>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>

                  <div className="mt-4 ml-9 rounded-md border-l-[3px] border-marca-400 bg-marca-50 p-3.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-marca-600">
                      Explicacion
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-neutro-700">
                      {pregunta.explicacion}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </Tarjeta>

        {/* --------------------------------------- Desempeno por componente */}
        <aside className="space-y-6 lg:sticky lg:top-6">
          <Tarjeta>
            <TarjetaCabecera titulo="Desempeno por componente" />
            <div className="space-y-4 p-5">
              {competencias.map((c) => (
                <BarraCompetencia
                  key={c.clave}
                  nombre={c.nombre}
                  pct={c.pct}
                  aciertos={c.aciertos}
                  total={c.total}
                  peso={c.peso}
                />
              ))}
            </div>
          </Tarjeta>

          <Insignia tono="neutro" className="w-full justify-center py-2">
            Preguntas de demostracion
          </Insignia>
        </aside>
      </div>
    </>
  );
}
