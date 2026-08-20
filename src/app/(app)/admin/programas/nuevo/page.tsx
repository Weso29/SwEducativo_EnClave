import type { Metadata } from "next";
import { db } from "@/lib/db";
import { EncabezadoPagina } from "@/components/app/EncabezadoPagina";
import { FormularioPrograma } from "@/components/admin/Formularios";

export const metadata: Metadata = { title: "Nuevo programa · Administración" };

export default async function NuevoPrograma() {
  const expertos = await db.experto.findMany({ select: { id: true, nombre: true, activo: true }, orderBy: { nombre: "asc" } });
  return <><EncabezadoPagina sobretitulo="Catálogo" titulo="Crear programa" descripcion="Defina la ficha comercial y su visibilidad." volver={{ href: "/admin/programas", etiqueta: "Volver a programas" }} /><FormularioPrograma expertos={expertos} /></>;
}
