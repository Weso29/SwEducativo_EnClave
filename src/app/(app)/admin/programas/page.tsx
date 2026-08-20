import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { alternarPrograma } from "@/lib/acciones/admin";
import { EncabezadoPagina } from "@/components/app/EncabezadoPagina";
import { Boton, BotonEnlace, Entrada, Insignia, Tarjeta } from "@/components/ui";
import { formatoCOP } from "@/lib/utils";

export const metadata: Metadata = { title: "Programas · Administración" };
export const dynamic = "force-dynamic";

export default async function AdminProgramas({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const programas = await db.programa.findMany({
    where: q ? { OR: [{ titulo: { contains: q } }, { area: { contains: q } }, { slug: { contains: q } }] } : undefined,
    include: { experto: { select: { nombre: true } }, _count: { select: { matriculas: true } } },
    orderBy: [{ orden: "asc" }, { creadoEn: "desc" }],
  });
  return (
    <>
      <EncabezadoPagina sobretitulo="Catálogo" titulo="Programas" descripcion="Oferta académica visible y en preparación." accion={<BotonEnlace href="/admin/programas/nuevo">Crear programa</BotonEnlace>} />
      <form className="mb-4 flex gap-2" role="search"><Entrada name="q" type="search" defaultValue={q} placeholder="Buscar por título, área o slug" aria-label="Buscar programas" /><Boton type="submit" variante="secundario">Buscar</Boton></form>
      <Tarjeta className="overflow-hidden">
        <div className="tabla-scroll"><table className="w-full min-w-[820px] text-sm"><thead><tr className="border-b border-neutro-200 text-left">{["Programa", "Experto", "Precio", "Matrículas", "Estado", "Acciones"].map((h) => <th key={h} className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-neutro-500">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-neutro-100">{programas.map((programa) => <tr key={programa.id}><td className="px-5 py-4"><p className="font-medium text-marca-900">{programa.titulo}</p><p className="text-xs text-neutro-500">{programa.area} · /{programa.slug}</p></td><td className="px-5 py-4 text-neutro-600">{programa.experto.nombre}</td><td className="px-5 py-4 text-neutro-600">{programa.gratuito ? "Gratuito" : formatoCOP(programa.precioCOP)}</td><td className="px-5 py-4 text-neutro-600">{programa._count.matriculas}</td><td className="px-5 py-4"><Insignia tono={programa.publicado ? "exito" : "neutro"}>{programa.publicado ? "Publicado" : "Borrador"}</Insignia></td><td className="px-5 py-4"><div className="flex items-center gap-3"><Link className="font-medium text-marca-700 hover:underline" href={`/admin/programas/${programa.id}`}>Editar</Link><Link className="text-neutro-600 hover:underline" href={`/programas/${programa.slug}`}>Ver</Link><form action={alternarPrograma}><input type="hidden" name="id" value={programa.id} /><button className="text-sm font-medium text-neutro-600 hover:text-marca-700" type="submit">{programa.publicado ? "Despublicar" : "Publicar"}</button></form></div></td></tr>)}</tbody>
        </table></div>
        {programas.length === 0 ? <p className="p-8 text-center text-sm text-neutro-500">No hay programas que coincidan con la búsqueda.</p> : null}
      </Tarjeta>
    </>
  );
}
