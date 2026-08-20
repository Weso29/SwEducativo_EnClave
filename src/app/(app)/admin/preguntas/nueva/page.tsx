import type { Metadata } from "next";
import { db } from "@/lib/db";
import { EncabezadoPagina } from "@/components/app/EncabezadoPagina";
import { FormularioPregunta } from "@/components/admin/Formularios";
export const metadata: Metadata = { title: "Nueva pregunta · Administración" };
export default async function NuevaPregunta() { const cargos = await db.cargo.findMany({ select: { id: true, nombre: true, convocatoria: { select: { entidad: { select: { nombre: true } } } } }, orderBy: { nombre: "asc" } }); return <><EncabezadoPagina sobretitulo="Ruta al Cargo" titulo="Crear pregunta" descripcion="Cada pregunta debe incluir respuesta y explicación pedagógica verificable." volver={{ href: "/admin/preguntas", etiqueta: "Volver al banco" }} /><FormularioPregunta cargos={cargos} /></>; }
