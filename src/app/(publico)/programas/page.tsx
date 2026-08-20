import type { Metadata } from "next";
import { Suspense } from "react";
import { db } from "@/lib/db";
import { BotonEnlace, EstadoVacio } from "@/components/ui";
import { FiltrosCatalogo } from "@/components/catalogo/FiltrosCatalogo";
import {
  TarjetaPrograma,
  type ProgramaTarjeta,
} from "@/components/catalogo/TarjetaPrograma";
import { IconoBuscar } from "@/components/ui/Iconos";
import { normalizar } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Catalogo de programas",
  description:
    "Cursos, diplomados, masterclasses, rutas de formacion y preparacion para concursos de meritos.",
};

export const dynamic = "force-dynamic";

type Busqueda = {
  tipo?: string;
  area?: string;
  nivel?: string;
  modalidad?: string;
  precio?: string;
  q?: string;
};

export default async function PaginaCatalogo({
  searchParams,
}: {
  searchParams: Promise<Busqueda>;
}) {
  const filtros = await searchParams;

  const programas = await db.programa.findMany({
    where: {
      publicado: true,
      ...(filtros.tipo ? { tipo: filtros.tipo } : {}),
      ...(filtros.area ? { area: filtros.area } : {}),
      ...(filtros.nivel ? { nivel: filtros.nivel } : {}),
      ...(filtros.modalidad ? { modalidad: filtros.modalidad } : {}),
      ...(filtros.precio === "gratis" ? { gratuito: true } : {}),
    },
    include: { experto: { select: { nombre: true } } },
    orderBy: [{ destacado: "desc" }, { orden: "asc" }, { creadoEn: "asc" }],
  });

  // La busqueda textual se resuelve en memoria: SQLite no ofrece un `contains`
  // insensible a acentos y el catalogo del prototipo es pequeno.
  const termino = filtros.q ? normalizar(filtros.q) : "";
  const resultados = termino
    ? programas.filter((p) =>
        [p.titulo, p.resumen, p.area, p.experto.nombre]
          .map(normalizar)
          .some((campo) => campo.includes(termino)),
      )
    : programas;

  const todos = await db.programa.findMany({
    where: { publicado: true },
    select: { area: true, nivel: true, modalidad: true },
  });

  const unicos = (valores: string[]) => [...new Set(valores)].sort();

  return (
    <>
      <section className="trama-marca">
        <div className="contenedor py-12 sm:py-16">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-acento-300">
            Formacion
          </p>
          <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">
            Catalogo de programas
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-marca-100 sm:text-base">
            Programas disenados y dictados por profesionales en ejercicio. Cada
            uno indica su intensidad, modalidad, temario y resultados esperados.
          </p>
        </div>
      </section>

      <section className="contenedor py-8 sm:py-10">
        <Suspense
          fallback={<div className="esqueleto h-48 w-full" aria-hidden="true" />}
        >
          <FiltrosCatalogo
            areas={unicos(todos.map((p) => p.area))}
            niveles={unicos(todos.map((p) => p.nivel))}
            modalidades={unicos(todos.map((p) => p.modalidad))}
            total={resultados.length}
          />
        </Suspense>

        {resultados.length === 0 ? (
          <EstadoVacio
            className="mt-8"
            icono={<IconoBuscar className="size-5" />}
            titulo="No encontramos programas con esos criterios"
            descripcion="Pruebe con menos filtros o revise el catalogo completo."
            accion={
              <BotonEnlace href="/programas" variante="secundario">
                Limpiar filtros
              </BotonEnlace>
            }
          />
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {resultados.map((programa) => (
              <TarjetaPrograma
                key={programa.slug}
                programa={programa as ProgramaTarjeta}
              />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
