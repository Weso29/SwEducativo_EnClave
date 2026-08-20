import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { EncabezadoPagina } from "@/components/app/EncabezadoPagina";
import { FormularioPregunta } from "@/components/admin/Formularios";
import { Aviso } from "@/components/ui";
export const metadata: Metadata = { title: "Editar pregunta · Administración" };
export default async function EditarPregunta({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ guardado?: string }> }) { const [{ id }, { guardado }] = await Promise.all([params, searchParams]); const [pregunta, cargos] = await Promise.all([db.pregunta.findUnique({ where: { id } }), db.cargo.findMany({ select: { id: true, nombre: true, convocatoria: { select: { entidad: { select: { nombre: true } } } } }, orderBy: { nombre: "asc" } })]); if (!pregunta) notFound(); return <><EncabezadoPagina sobretitulo="Ruta al Cargo" titulo="Editar pregunta" descripcion={pregunta.competencia} volver={{ href: "/admin/preguntas", etiqueta: "Volver al banco" }} />{guardado ? <Aviso tono="exito" className="mb-5">Pregunta guardada correctamente.</Aviso> : null}<FormularioPregunta pregunta={pregunta} cargos={cargos} /></>; }
