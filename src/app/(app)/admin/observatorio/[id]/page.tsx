import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { EncabezadoPagina } from "@/components/app/EncabezadoPagina";
import { FormularioPublicacion } from "@/components/admin/Formularios";
import { Aviso } from "@/components/ui";
export const metadata: Metadata = { title: "Editar publicación · Administración" };
export default async function EditarPublicacion({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ guardado?: string }> }) { const [{ id }, { guardado }] = await Promise.all([params, searchParams]); const publicacion = await db.publicacion.findUnique({ where: { id } }); if (!publicacion) notFound(); const datos = { ...publicacion, publicadoEn: publicacion.publicadoEn.toISOString().slice(0, 10) }; return <><EncabezadoPagina sobretitulo="Gestión editorial" titulo={`Editar: ${publicacion.titulo}`} volver={{ href: "/admin/observatorio", etiqueta: "Volver al Observatorio" }} />{guardado ? <Aviso tono="exito" className="mb-5">Publicación guardada correctamente.</Aviso> : null}<FormularioPublicacion publicacion={datos} /></>; }
