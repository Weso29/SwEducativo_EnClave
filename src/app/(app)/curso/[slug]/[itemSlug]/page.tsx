import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requerirUsuario } from "@/lib/auth/session";
import { obtenerLms } from "@/lib/lms";
import { EncabezadoPagina } from "@/components/app/EncabezadoPagina";
import { BarraProgreso, Insignia } from "@/components/ui";
import { VisorItem } from "@/components/curso/VisorItem";
import { IconoReloj } from "@/components/ui/Iconos";
import { formatoMinutos } from "@/lib/utils";
import { ETIQUETA_ITEM } from "@/components/curso/tipos";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ itemSlug: string }>;
}): Promise<Metadata> {
  const { itemSlug } = await params;
  const item = await db.itemCurso.findUnique({ where: { slug: itemSlug } });
  return { title: item?.titulo ?? "Modulo" };
}

export default async function PaginaItem({
  params,
}: {
  params: Promise<{ slug: string; itemSlug: string }>;
}) {
  const { slug, itemSlug } = await params;
  const usuario = await requerirUsuario();
  const lms = obtenerLms();

  const programa = await db.programa.findUnique({ where: { slug } });
  if (!programa) notFound();

  if (!(await lms.estaMatriculado(usuario.id, programa.id))) {
    redirect(`/programas/${slug}`);
  }

  const curso = await lms.obtenerCursoPorPrograma(slug);
  if (!curso) notFound();

  // Lista aplanada en orden de estudio: da los vecinos y el indice actual.
  const items = curso.secciones.flatMap((s) =>
    s.items.map((i) => ({ ...i, seccionTitulo: s.titulo })),
  );

  const indice = items.findIndex((i) => i.slug === itemSlug);
  if (indice === -1) notFound();

  const item = items[indice];
  const anterior = indice > 0 ? items[indice - 1] : null;
  const siguiente = indice < items.length - 1 ? items[indice + 1] : null;

  const progreso = await lms.obtenerProgreso(usuario.id, curso.id);
  const completado = progreso.itemsCompletados.includes(item.id);

  return (
    <>
      <EncabezadoPagina
        volver={{ href: `/curso/${slug}`, etiqueta: curso.titulo }}
        sobretitulo={item.seccionTitulo}
        titulo={item.titulo}
      />

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Insignia tono="marca">{ETIQUETA_ITEM[item.tipo] ?? item.tipo}</Insignia>
        <Insignia>
          <IconoReloj className="size-3.5" />
          {formatoMinutos(item.duracionMin)}
        </Insignia>
        <span className="text-sm text-neutro-500">
          Modulo {indice + 1} de {items.length}
        </span>
        <BarraProgreso
          className="ml-auto w-full max-w-[200px]"
          valor={progreso.porcentaje}
          tono={progreso.completado ? "exito" : "marca"}
        />
      </div>

      <VisorItem
        cursoSlug={slug}
        item={{
          id: item.id,
          titulo: item.titulo,
          tipo: item.tipo,
          contenido: (item.contenido ?? {}) as Record<string, unknown>,
        }}
        completadoInicial={completado}
        anterior={anterior ? { slug: anterior.slug, titulo: anterior.titulo } : null}
        siguiente={
          siguiente ? { slug: siguiente.slug, titulo: siguiente.titulo } : null
        }
      />
    </>
  );
}
