import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { alternarPublicacion } from "@/lib/acciones/admin";
import { EncabezadoPagina } from "@/components/app/EncabezadoPagina";
import { BotonEnlace, Insignia, Tarjeta } from "@/components/ui";
import { formatoFechaCorta } from "@/lib/utils";

export const metadata: Metadata = { title: "Observatorio · Administración" };
export const dynamic = "force-dynamic";
export default async function AdminObservatorio() {
  const publicaciones = await db.publicacion.findMany({ orderBy: [{ publicadoEn: "desc" }, { creadoEn: "desc" }] });
  return <><EncabezadoPagina sobretitulo="Gestión editorial" titulo="Observatorio" descripcion="Análisis y novedades con control de publicación y fuente." accion={<BotonEnlace href="/admin/observatorio/nuevo">Crear publicación</BotonEnlace>} />
    <Tarjeta className="overflow-hidden"><div className="tabla-scroll"><table className="w-full min-w-[760px] text-sm"><thead><tr className="border-b border-neutro-200 text-left">{["Publicación", "Categoría", "Fecha", "Fuente", "Estado", "Acciones"].map((h) => <th key={h} className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-neutro-500">{h}</th>)}</tr></thead><tbody className="divide-y divide-neutro-100">{publicaciones.map((publicacion) => <tr key={publicacion.id}><td className="max-w-md px-5 py-4"><p className="font-medium text-marca-900">{publicacion.titulo}</p><p className="mt-1 line-clamp-1 text-xs text-neutro-500">{publicacion.resumen}</p></td><td className="px-5 py-4 text-neutro-600">{publicacion.categoria}</td><td className="whitespace-nowrap px-5 py-4 text-neutro-600">{formatoFechaCorta(publicacion.publicadoEn)}</td><td className="px-5 py-4 text-neutro-600">{publicacion.fuente}</td><td className="px-5 py-4"><Insignia tono={publicacion.publicada ? "exito" : "neutro"}>{publicacion.publicada ? "Publicada" : "Borrador"}</Insignia></td><td className="px-5 py-4"><div className="flex gap-3"><Link href={`/admin/observatorio/${publicacion.id}`} className="font-medium text-marca-700 hover:underline">Editar</Link><Link href={`/observatorio/${publicacion.slug}`} className="text-neutro-600 hover:underline">Ver</Link><form action={alternarPublicacion}><input type="hidden" name="id" value={publicacion.id} /><button type="submit" className="text-sm font-medium text-neutro-600 hover:text-marca-700">{publicacion.publicada ? "Despublicar" : "Publicar"}</button></form></div></td></tr>)}</tbody></table></div></Tarjeta>
  </>;
}
