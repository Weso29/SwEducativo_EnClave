import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { EncabezadoPagina } from "@/components/app/EncabezadoPagina";
import { FormularioExperto } from "@/components/admin/Formularios";
import { Aviso } from "@/components/ui";
export const metadata: Metadata = { title: "Editar experto · Administración" };
export default async function EditarExperto({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ guardado?: string }> }) { const [{ id }, { guardado }] = await Promise.all([params, searchParams]); const experto = await db.experto.findUnique({ where: { id } }); if (!experto) notFound(); return <><EncabezadoPagina sobretitulo="Equipo académico" titulo={`Editar: ${experto.nombre}`} volver={{ href: "/admin/expertos", etiqueta: "Volver a expertos" }} />{guardado ? <Aviso tono="exito" className="mb-5">Experto guardado correctamente.</Aviso> : null}<FormularioExperto experto={experto} /></>; }
