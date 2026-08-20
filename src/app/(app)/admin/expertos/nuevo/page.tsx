import type { Metadata } from "next";
import { EncabezadoPagina } from "@/components/app/EncabezadoPagina";
import { FormularioExperto } from "@/components/admin/Formularios";
export const metadata: Metadata = { title: "Nuevo experto · Administración" };
export default function NuevoExperto() { return <><EncabezadoPagina sobretitulo="Equipo académico" titulo="Crear experto" descripcion="Registre el perfil profesional que acompañará los programas." volver={{ href: "/admin/expertos", etiqueta: "Volver a expertos" }} /><FormularioExperto /></>; }
