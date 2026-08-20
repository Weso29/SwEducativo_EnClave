import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { alternarExperto } from "@/lib/acciones/admin";
import { EncabezadoPagina } from "@/components/app/EncabezadoPagina";
import { Avatar, BotonEnlace, Insignia, Tarjeta } from "@/components/ui";

export const metadata: Metadata = { title: "Expertos · Administración" };
export const dynamic = "force-dynamic";

export default async function AdminExpertos() {
  const expertos = await db.experto.findMany({ include: { _count: { select: { programas: true } } }, orderBy: { nombre: "asc" } });
  return <><EncabezadoPagina sobretitulo="Equipo académico" titulo="Expertos" descripcion="Perfiles responsables de la oferta formativa." accion={<BotonEnlace href="/admin/expertos/nuevo">Crear experto</BotonEnlace>} />
    <div className="grid gap-4 lg:grid-cols-2">{expertos.map((experto) => <Tarjeta key={experto.id} className="p-5"><div className="flex items-start gap-4"><Avatar iniciales={experto.iniciales} tamano="lg" /><div className="min-w-0 flex-1"><div className="flex flex-wrap items-start justify-between gap-2"><div><h2 className="font-semibold text-marca-900">{experto.nombre}</h2><p className="text-sm text-neutro-500">{experto.titulo}</p></div><Insignia tono={experto.activo ? "exito" : "neutro"}>{experto.activo ? "Activo" : "Inactivo"}</Insignia></div><p className="mt-3 line-clamp-2 text-sm leading-relaxed text-neutro-600">{experto.bio}</p><p className="mt-3 text-xs text-neutro-500">{experto._count.programas} programas asociados</p><div className="mt-4 flex gap-4"><Link className="text-sm font-medium text-marca-700 hover:underline" href={`/admin/expertos/${experto.id}`}>Editar</Link><form action={alternarExperto}><input type="hidden" name="id" value={experto.id} /><button type="submit" className="text-sm font-medium text-neutro-600 hover:text-marca-700">{experto.activo ? "Desactivar" : "Activar"}</button></form></div></div></div></Tarjeta>)}</div>
  </>;
}
