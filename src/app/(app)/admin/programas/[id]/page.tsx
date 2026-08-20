import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { EncabezadoPagina } from "@/components/app/EncabezadoPagina";
import { FormularioPrograma } from "@/components/admin/Formularios";
import { Aviso } from "@/components/ui";

export const metadata: Metadata = { title: "Editar programa · Administración" };
export default async function EditarPrograma({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ guardado?: string }> }) {
  const [{ id }, { guardado }] = await Promise.all([params, searchParams]);
  const [programa, expertos] = await Promise.all([db.programa.findUnique({ where: { id } }), db.experto.findMany({ select: { id: true, nombre: true, activo: true }, orderBy: { nombre: "asc" } })]);
  if (!programa) notFound();
  return <><EncabezadoPagina sobretitulo="Catálogo" titulo={`Editar: ${programa.titulo}`} descripcion="Los cambios guardados se reflejan en el catálogo según el estado de publicación." volver={{ href: "/admin/programas", etiqueta: "Volver a programas" }} />{guardado ? <Aviso tono="exito" className="mb-5">Programa guardado correctamente.</Aviso> : null}<FormularioPrograma programa={programa} expertos={expertos} /></>;
}
