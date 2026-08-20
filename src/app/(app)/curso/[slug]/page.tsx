import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requerirUsuario } from "@/lib/auth/session";
import { obtenerLms } from "@/lib/lms";
import { EncabezadoPagina } from "@/components/app/EncabezadoPagina";
import {
  Aviso,
  BarraProgreso,
  BotonEnlace,
  Insignia,
  Tarjeta,
  TarjetaCabecera,
} from "@/components/ui";
import {
  IconoCheck,
  IconoCheckCirculo,
  IconoDocumento,
  IconoFlechaDerecha,
  IconoJuego,
  IconoLibro,
  IconoPremio,
  IconoReloj,
} from "@/components/ui/Iconos";
import { ETIQUETA_ITEM, ICONO_ITEM } from "@/components/curso/tipos";
import { formatoMinutos } from "@/lib/utils";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const programa = await db.programa.findUnique({ where: { slug } });
  return { title: programa?.titulo ?? "Curso" };
}

export default async function PaginaCurso({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const usuario = await requerirUsuario();
  const lms = obtenerLms();

  const programa = await db.programa.findUnique({
    where: { slug },
    include: { experto: true },
  });
  if (!programa) notFound();

  // Sin matricula no hay acceso al aula: se devuelve a la ficha comercial.
  const matriculado = await lms.estaMatriculado(usuario.id, programa.id);
  if (!matriculado) redirect(`/programas/${slug}`);

  const curso = await lms.obtenerCursoPorPrograma(slug);
  if (!curso) notFound();

  const progreso = await lms.obtenerProgreso(usuario.id, curso.id);
  const completados = new Set(progreso.itemsCompletados);

  const certificado = await db.certificado.findFirst({
    where: { userId: usuario.id, programaId: programa.id },
  });

  const totalMinutos = curso.secciones
    .flatMap((s) => s.items)
    .reduce((suma, i) => suma + i.duracionMin, 0);

  return (
    <>
      <EncabezadoPagina
        volver={{ href: "/mis-programas", etiqueta: "Mis programas" }}
        sobretitulo={programa.area}
        titulo={curso.titulo}
        accion={
          progreso.siguienteItemSlug ? (
            <BotonEnlace
              href={`/curso/${slug}/${progreso.siguienteItemSlug}`}
              tamano="lg"
            >
              {progreso.porcentaje === 0 ? "Comenzar curso" : "Continuar"}
              <IconoFlechaDerecha className="size-[18px]" />
            </BotonEnlace>
          ) : undefined
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_300px] lg:items-start">
        <div className="min-w-0 space-y-6">
          {/* Portada */}
          <Tarjeta className="overflow-hidden">
            <div className="trama-marca px-6 py-7">
              <div className="mb-3 flex flex-wrap gap-2">
                <Insignia tono="oscuro">{programa.modalidad}</Insignia>
                <Insignia tono="oscuro">{programa.nivel}</Insignia>
                <Insignia tono="oscuro">{programa.intensidad} horas</Insignia>
              </div>
              <p className="max-w-2xl text-[15px] leading-relaxed text-marca-100">
                {curso.bienvenida}
              </p>
            </div>

            {curso.objetivos.length > 0 ? (
              <div className="p-6">
                <h2 className="text-sm font-semibold uppercase tracking-wide text-neutro-400">
                  Objetivos de aprendizaje
                </h2>
                <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {curso.objetivos.map((o) => (
                    <li key={o} className="flex items-start gap-2.5">
                      <IconoCheckCirculo className="mt-0.5 size-[18px] shrink-0 text-exito-500" />
                      <span className="text-sm leading-relaxed text-neutro-700">
                        {o}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </Tarjeta>

          {progreso.completado && certificado ? (
            <Aviso tono="exito" titulo="Curso completado">
              Su certificado ya esta disponible.{" "}
              <Link
                href={`/certificados/${certificado.codigo}`}
                className="font-medium underline underline-offset-2"
              >
                Ver certificado
              </Link>
            </Aviso>
          ) : null}

          {/* Contenido */}
          <Tarjeta>
            <TarjetaCabecera
              titulo="Contenido del curso"
              descripcion={`${curso.secciones.length} secciones - ${progreso.totalItems} modulos - ${formatoMinutos(totalMinutos)}`}
            />

            <ol className="divide-y divide-neutro-200">
              {curso.secciones.map((seccion) => {
                const hechos = seccion.items.filter((i) =>
                  completados.has(i.id),
                ).length;
                const seccionCompleta = hechos === seccion.items.length;

                return (
                  <li key={seccion.id}>
                    <div className="flex items-start gap-3 bg-neutro-50 px-5 py-3.5">
                      <span
                        className={cn(
                          "inline-flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                          seccionCompleta
                            ? "bg-exito-500 text-white"
                            : "bg-marca-700 text-white",
                        )}
                      >
                        {seccionCompleta ? (
                          <IconoCheck className="size-3.5" />
                        ) : (
                          seccion.orden
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-[15px] font-semibold text-marca-900">
                          {seccion.titulo}
                        </h3>
                        <p className="mt-0.5 text-xs text-neutro-500">
                          {seccion.resumen}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs tabular-nums text-neutro-500">
                        {hechos}/{seccion.items.length}
                      </span>
                    </div>

                    <ul className="divide-y divide-neutro-100">
                      {seccion.items.map((item) => {
                        const hecho = completados.has(item.id);
                        const Icono = ICONO_ITEM[item.tipo] ?? IconoLibro;

                        return (
                          <li key={item.id}>
                            <Link
                              href={`/curso/${slug}/${item.slug}`}
                              className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-neutro-50"
                            >
                              <span
                                className={cn(
                                  "inline-flex size-8 shrink-0 items-center justify-center rounded-full border",
                                  hecho
                                    ? "border-exito-500 bg-exito-50 text-exito-600"
                                    : "border-neutro-300 bg-white text-neutro-400",
                                )}
                              >
                                {hecho ? (
                                  <IconoCheck className="size-4" />
                                ) : (
                                  <Icono className="size-4" />
                                )}
                              </span>

                              <div className="min-w-0 flex-1">
                                <p
                                  className={cn(
                                    "text-sm font-medium leading-snug",
                                    hecho ? "text-neutro-500" : "text-marca-900",
                                  )}
                                >
                                  {item.titulo}
                                </p>
                                <p className="mt-0.5 text-xs text-neutro-400">
                                  {ETIQUETA_ITEM[item.tipo]} -{" "}
                                  {formatoMinutos(item.duracionMin)}
                                </p>
                              </div>

                              <IconoFlechaDerecha className="size-4 shrink-0 text-neutro-300" />
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </li>
                );
              })}
            </ol>
          </Tarjeta>
        </div>

        {/* -------------------------------------------------- Barra lateral */}
        <aside className="space-y-6 lg:sticky lg:top-6">
          <Tarjeta className="p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-neutro-400">
              Su progreso
            </p>

            <div className="mt-4 flex items-baseline gap-2">
              <span className="font-display text-4xl font-bold tabular-nums text-marca-900">
                {progreso.porcentaje}%
              </span>
              <span className="text-sm text-neutro-500">completado</span>
            </div>

            <BarraProgreso
              className="mt-3"
              valor={progreso.porcentaje}
              tono={progreso.completado ? "exito" : "marca"}
              mostrarValor={false}
            />

            <p className="mt-2.5 text-sm text-neutro-600">
              {progreso.itemsCompletados.length} de {progreso.totalItems} modulos
            </p>

            {progreso.siguienteItemSlug ? (
              <BotonEnlace
                href={`/curso/${slug}/${progreso.siguienteItemSlug}`}
                className="mt-5 w-full"
              >
                Continuar
                <IconoFlechaDerecha className="size-[18px]" />
              </BotonEnlace>
            ) : (
              <div className="mt-5 rounded-md bg-exito-50 p-3 text-center text-sm font-medium text-exito-700">
                Curso finalizado
              </div>
            )}
          </Tarjeta>

          <Tarjeta className="p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-neutro-400">
              Docente
            </p>
            <p className="mt-3 font-display text-base font-semibold text-marca-900">
              {programa.experto.nombre}
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-acento-600">
              {programa.experto.titulo}
            </p>
          </Tarjeta>

          <Tarjeta className="p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-neutro-400">
              Ficha
            </p>
            <dl className="mt-3.5 space-y-3 text-sm">
              {[
                { icono: IconoReloj, k: "Intensidad", v: `${programa.intensidad} horas` },
                { icono: IconoLibro, k: "Modulos", v: String(progreso.totalItems) },
                {
                  icono: IconoPremio,
                  k: "Certifica",
                  v: `${programa.certificaHoras} horas`,
                },
              ].map((f) => (
                <div key={f.k} className="flex items-center gap-2.5">
                  <f.icono className="size-4 shrink-0 text-neutro-400" />
                  <dt className="text-neutro-500">{f.k}:</dt>
                  <dd className="font-medium text-marca-800">{f.v}</dd>
                </div>
              ))}
            </dl>
          </Tarjeta>
        </aside>
      </div>
    </>
  );
}
