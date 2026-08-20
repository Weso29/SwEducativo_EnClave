import type { Metadata } from "next";
import { Suspense } from "react";
import { db } from "@/lib/db";
import { obtenerUsuario } from "@/lib/auth/session";
import { EncabezadoPagina } from "@/components/app/EncabezadoPagina";
import { BotonEnlace, EstadoVacio, Insignia, Tarjeta } from "@/components/ui";
import { TarjetaPublicacion } from "@/components/observatorio/TarjetaPublicacion";
import { FiltrosObservatorio } from "@/components/observatorio/FiltrosObservatorio";
import { IconoBuscar, IconoMarcador } from "@/components/ui/Iconos";
import { normalizar, parseJSON } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Observatorio Juridico",
  description:
    "Novedades normativas, jurisprudenciales y doctrinales para el ejercicio profesional.",
};

export const dynamic = "force-dynamic";

export default async function PaginaObservatorio({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string; etiqueta?: string; q?: string; guardadas?: string }>;
}) {
  const filtros = await searchParams;
  const usuario = await obtenerUsuario();

  const guardadas = usuario
    ? await db.publicacionGuardada.findMany({
        where: { userId: usuario.id },
        select: { publicacionId: true },
      })
    : [];
  const idsGuardados = new Set(guardadas.map((g) => g.publicacionId));

  const publicaciones = await db.publicacion.findMany({
    where: {
      publicada: true,
      ...(filtros.categoria ? { categoria: filtros.categoria } : {}),
      ...(filtros.guardadas === "1" && usuario
        ? { id: { in: [...idsGuardados] } }
        : {}),
    },
    orderBy: { publicadoEn: "desc" },
  });

  const termino = filtros.q ? normalizar(filtros.q) : "";
  const porEtiqueta = filtros.etiqueta
    ? publicaciones.filter((p) =>
        parseJSON<string[]>(p.etiquetas, []).includes(filtros.etiqueta as string),
      )
    : publicaciones;

  const resultados = termino
    ? porEtiqueta.filter((p) =>
        [p.titulo, p.resumen, p.categoria]
          .map(normalizar)
          .some((campo) => campo.includes(termino)),
      )
    : porEtiqueta;

  const todas = await db.publicacion.findMany({
    where: { publicada: true },
    select: { categoria: true, etiquetas: true },
  });

  const categorias = [...new Set(todas.map((p) => p.categoria))].sort();
  const etiquetas = [
    ...new Set(todas.flatMap((p) => parseJSON<string[]>(p.etiquetas, []))),
  ].sort();

  const destacada = resultados.find((p) => p.destacada) ?? resultados[0];
  const resto = resultados.filter((p) => p.id !== destacada?.id);

  return (
    <>
      <EncabezadoPagina
        sobretitulo="Observatorio Juridico"
        titulo="Novedades que cambian su practica"
        descripcion="Seguimiento de normativa, jurisprudencia, doctrina y transformacion digital del ejercicio juridico. Cada publicacion indica su fuente."
        accion={
          usuario ? (
            <BotonEnlace
              href={filtros.guardadas === "1" ? "/observatorio" : "/observatorio?guardadas=1"}
              variante="secundario"
            >
              <IconoMarcador className="size-[18px]" />
              {filtros.guardadas === "1" ? "Ver todas" : `Guardadas (${idsGuardados.size})`}
            </BotonEnlace>
          ) : undefined
        }
      />

      <Suspense fallback={<div className="esqueleto h-32 w-full" aria-hidden="true" />}>
        <FiltrosObservatorio
          categorias={categorias}
          etiquetas={etiquetas}
          total={resultados.length}
        />
      </Suspense>

      {resultados.length === 0 ? (
        <EstadoVacio
          className="mt-8"
          icono={<IconoBuscar className="size-5" />}
          titulo={
            filtros.guardadas === "1"
              ? "Aun no ha guardado publicaciones"
              : "Sin resultados"
          }
          descripcion={
            filtros.guardadas === "1"
              ? "Use el boton Guardar en cualquier publicacion para tenerla a mano."
              : "Pruebe con otros terminos o quite algun filtro."
          }
          accion={
            <BotonEnlace href="/observatorio" variante="secundario">
              Ver todas las publicaciones
            </BotonEnlace>
          }
        />
      ) : (
        <>
          {destacada && !filtros.q && !filtros.etiqueta ? (
            <Tarjeta className="mt-8 overflow-hidden">
              <div className="grid gap-0 md:grid-cols-[1.2fr_1fr]">
                <div className="p-6 sm:p-8">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <Insignia tono="acento">Destacado</Insignia>
                    <Insignia tono="neutro">{destacada.categoria}</Insignia>
                  </div>
                  <h2 className="font-display text-2xl font-semibold leading-snug text-marca-900">
                    <a
                      href={`/observatorio/${destacada.slug}`}
                      className="hover:text-marca-700"
                    >
                      {destacada.titulo}
                    </a>
                  </h2>
                  <p className="mt-3 text-[15px] leading-relaxed text-neutro-600">
                    {destacada.resumen}
                  </p>
                  <BotonEnlace
                    href={`/observatorio/${destacada.slug}`}
                    className="mt-5"
                  >
                    Leer analisis
                  </BotonEnlace>
                </div>
                <div className="hidden bg-marca-900 p-8 md:block">
                  <div
                    aria-hidden="true"
                    className="h-full w-full rounded-lg opacity-20"
                    style={{
                      backgroundImage:
                        "repeating-linear-gradient(115deg, #fff 0 1px, transparent 1px 14px)",
                    }}
                  />
                </div>
              </div>
            </Tarjeta>
          ) : null}

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {(destacada && !filtros.q && !filtros.etiqueta ? resto : resultados).map(
              (p) => (
                <TarjetaPublicacion key={p.slug} publicacion={p} />
              ),
            )}
          </div>
        </>
      )}
    </>
  );
}
