import type { Metadata } from "next";
import { EncabezadoPagina } from "@/components/app/EncabezadoPagina";
import { FormularioPublicacion } from "@/components/admin/Formularios";
export const metadata: Metadata = { title: "Nueva publicación · Administración" };
export default function NuevaPublicacion() { return <><EncabezadoPagina sobretitulo="Gestión editorial" titulo="Crear publicación" descripcion="Prepare contenido verificable para el Observatorio." volver={{ href: "/admin/observatorio", etiqueta: "Volver al Observatorio" }} /><FormularioPublicacion /></>; }
