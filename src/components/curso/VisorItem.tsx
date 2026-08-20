"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Aviso, Boton, BotonEnlace, Insignia } from "@/components/ui";
import {
  IconoCheck,
  IconoFlechaDerecha,
  IconoFlechaIzquierda,
  IconoPremio,
} from "@/components/ui/Iconos";
import { marcarItemCompletado } from "@/lib/acciones/curso";
import {
  ContenidoActividad,
  ContenidoCuestionario,
  ContenidoTexto,
  ContenidoVideo,
  type PreguntaCuestionario,
} from "./Contenidos";

type Vecino = { slug: string; titulo: string } | null;

export function VisorItem({
  cursoSlug,
  item,
  completadoInicial,
  anterior,
  siguiente,
}: {
  cursoSlug: string;
  item: {
    id: string;
    titulo: string;
    tipo: string;
    contenido: Record<string, unknown>;
  };
  completadoInicial: boolean;
  anterior: Vecino;
  siguiente: Vecino;
}) {
  const router = useRouter();
  const [completado, setCompletado] = useState(completadoInicial);
  const [pendiente, iniciar] = useTransition();
  const [aviso, setAviso] = useState<{
    tono: "exito" | "peligro";
    texto: string;
    certificado?: string;
  } | null>(null);

  function completar(puntaje?: number) {
    iniciar(async () => {
      const resultado = await marcarItemCompletado(item.id, puntaje);

      if (!resultado.ok) {
        setAviso({
          tono: "peligro",
          texto: resultado.mensaje ?? "No fue posible registrar el avance.",
        });
        return;
      }

      setCompletado(true);
      setAviso({
        tono: "exito",
        texto: resultado.completado
          ? "Ha completado el curso completo."
          : `Modulo completado. Su progreso es del ${resultado.porcentaje}%.`,
        certificado: resultado.certificadoCodigo,
      });
      router.refresh();
    });
  }

  const contenido = item.contenido;

  return (
    <>
      {aviso ? (
        <Aviso tono={aviso.tono} className="mb-6">
          {aviso.texto}
          {aviso.certificado ? (
            <>
              {" "}
              <Link
                href={`/certificados/${aviso.certificado}`}
                className="font-semibold underline underline-offset-2"
              >
                Ver su certificado
              </Link>
            </>
          ) : null}
        </Aviso>
      ) : null}

      <div className="superficie p-6 sm:p-8">
        {item.tipo === "leccion" || item.tipo === "lectura" ? (
          <ContenidoTexto html={String(contenido.html ?? "")} />
        ) : null}

        {item.tipo === "video" ? (
          <ContenidoVideo
            titulo={String(contenido.titulo ?? item.titulo)}
            descripcion={String(contenido.descripcion ?? "")}
            duracion={String(contenido.duracion ?? "")}
            capitulos={
              (contenido.capitulos as { tiempo: string; titulo: string }[]) ?? []
            }
            transcripcionDestacada={
              contenido.transcripcionDestacada
                ? String(contenido.transcripcionDestacada)
                : undefined
            }
          />
        ) : null}

        {item.tipo === "actividad" ? (
          <ContenidoActividad
            instrucciones={String(contenido.instrucciones ?? "")}
            pasos={(contenido.pasos as string[]) ?? []}
            criterios={(contenido.criterios as string[]) ?? []}
            entregable={
              contenido.entregable ? String(contenido.entregable) : undefined
            }
            nota={contenido.nota ? String(contenido.nota) : undefined}
            yaCompletada={completado}
            onEntregar={() => completar()}
          />
        ) : null}

        {item.tipo === "cuestionario" ? (
          <ContenidoCuestionario
            preguntas={(contenido.preguntas as PreguntaCuestionario[]) ?? []}
            puntajeAprobacion={Number(contenido.puntajeAprobacion ?? 70)}
            yaCompletado={completado}
            onFinalizar={(puntaje) => {
              if (puntaje >= Number(contenido.puntajeAprobacion ?? 70)) {
                completar(puntaje);
              }
            }}
          />
        ) : null}
      </div>

      {/* ------------------------------------------ Barra de acciones */}
      {item.tipo !== "cuestionario" && item.tipo !== "actividad" ? (
        <div className="superficie mt-6 flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="flex items-center gap-2.5">
            {completado ? (
              <Insignia tono="exito">
                <IconoCheck className="size-3.5" />
                Modulo completado
              </Insignia>
            ) : (
              <p className="text-sm text-neutro-600">
                Marque el modulo cuando termine de estudiarlo.
              </p>
            )}
          </div>

          {completado ? (
            siguiente ? (
              <BotonEnlace href={`/curso/${cursoSlug}/${siguiente.slug}`}>
                Siguiente modulo
                <IconoFlechaDerecha className="size-[18px]" />
              </BotonEnlace>
            ) : (
              <BotonEnlace href={`/curso/${cursoSlug}`} variante="secundario">
                Volver al curso
              </BotonEnlace>
            )
          ) : (
            <Boton onClick={() => completar()} disabled={pendiente}>
              {pendiente ? "Guardando..." : "Marcar como completado"}
              {!pendiente ? <IconoCheck className="size-[18px]" /> : null}
            </Boton>
          )}
        </div>
      ) : null}

      {completado && (item.tipo === "cuestionario" || item.tipo === "actividad") ? (
        <div className="superficie mt-6 flex flex-wrap items-center justify-between gap-4 p-5">
          <Insignia tono="exito">
            <IconoCheck className="size-3.5" />
            Modulo completado
          </Insignia>
          {siguiente ? (
            <BotonEnlace href={`/curso/${cursoSlug}/${siguiente.slug}`}>
              Siguiente modulo
              <IconoFlechaDerecha className="size-[18px]" />
            </BotonEnlace>
          ) : (
            <BotonEnlace href={`/curso/${cursoSlug}`} variante="secundario">
              <IconoPremio className="size-[18px]" />
              Volver al curso
            </BotonEnlace>
          )}
        </div>
      ) : null}

      {/* ------------------------------------------------- Navegacion */}
      <nav
        className="mt-6 grid gap-3 sm:grid-cols-2"
        aria-label="Navegacion entre modulos"
      >
        {anterior ? (
          <Link
            href={`/curso/${cursoSlug}/${anterior.slug}`}
            className="superficie group flex items-center gap-3 p-4 transition-colors hover:border-marca-300"
          >
            <IconoFlechaIzquierda className="size-4 shrink-0 text-neutro-400 transition-transform group-hover:-translate-x-0.5" />
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wide text-neutro-400">
                Anterior
              </p>
              <p className="lineas-2 text-sm font-medium text-marca-800">
                {anterior.titulo}
              </p>
            </div>
          </Link>
        ) : (
          <span />
        )}

        {siguiente ? (
          <Link
            href={`/curso/${cursoSlug}/${siguiente.slug}`}
            className="superficie group flex items-center justify-end gap-3 p-4 text-right transition-colors hover:border-marca-300"
          >
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-wide text-neutro-400">
                Siguiente
              </p>
              <p className="lineas-2 text-sm font-medium text-marca-800">
                {siguiente.titulo}
              </p>
            </div>
            <IconoFlechaDerecha className="size-4 shrink-0 text-neutro-400 transition-transform group-hover:translate-x-0.5" />
          </Link>
        ) : null}
      </nav>
    </>
  );
}
