import type { Metadata } from "next";
import { db } from "@/lib/db";
import { EncabezadoPagina } from "@/components/app/EncabezadoPagina";
import { FormularioMatricula } from "@/components/admin/Formularios";
import { Insignia, Tarjeta, TarjetaCabecera } from "@/components/ui";
import { formatoFechaCorta } from "@/lib/utils";

export const metadata: Metadata = { title: "Usuarios · Administración" };
export const dynamic = "force-dynamic";
export default async function AdminUsuarios() {
  const [usuarios, programas, matriculas] = await Promise.all([
    db.user.findMany({ include: { _count: { select: { matriculas: true, certificados: true } } }, orderBy: { creadoEn: "desc" } }),
    db.programa.findMany({ select: { id: true, titulo: true }, orderBy: { titulo: "asc" } }),
    db.matricula.findMany({ include: { user: true, programa: true }, orderBy: { creadoEn: "desc" }, take: 50 }),
  ]);
  return <><EncabezadoPagina sobretitulo="Operación académica" titulo="Usuarios y matrículas" descripcion="Consulta de cuentas y asignación manual de programas." />
    <Tarjeta className="mb-6"><TarjetaCabecera titulo="Crear matrícula" descripcion="La operación es idempotente: no duplica una matrícula existente." /><div className="p-5"><FormularioMatricula usuarios={usuarios.map(({ id, nombre, apellido, email }) => ({ id, nombre, apellido, email }))} programas={programas} /></div></Tarjeta>
    <div className="grid gap-6 xl:grid-cols-2"><Tarjeta className="overflow-hidden"><TarjetaCabecera titulo="Usuarios" descripcion={`${usuarios.length} cuentas registradas`} /><div className="tabla-scroll"><table className="w-full min-w-[560px] text-sm"><thead><tr className="border-b border-neutro-200 text-left">{["Usuario", "Rol", "Programas", "Certificados", "Registro"].map((h) => <th key={h} className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-neutro-500">{h}</th>)}</tr></thead><tbody className="divide-y divide-neutro-100">{usuarios.map((usuario) => <tr key={usuario.id}><td className="px-5 py-4"><p className="font-medium text-marca-900">{usuario.nombre} {usuario.apellido}</p><p className="text-xs text-neutro-500">{usuario.email}</p></td><td className="px-5 py-4"><Insignia tono={usuario.rol === "admin" ? "acento" : "marca"}>{usuario.rol}</Insignia></td><td className="px-5 py-4 text-neutro-600">{usuario._count.matriculas}</td><td className="px-5 py-4 text-neutro-600">{usuario._count.certificados}</td><td className="whitespace-nowrap px-5 py-4 text-neutro-600">{formatoFechaCorta(usuario.creadoEn)}</td></tr>)}</tbody></table></div></Tarjeta>
      <Tarjeta className="overflow-hidden"><TarjetaCabecera titulo="Matrículas recientes" descripcion={`${matriculas.length} registros mostrados`} /><ul className="divide-y divide-neutro-100">{matriculas.map((matricula) => <li key={matricula.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"><div><p className="text-sm font-medium text-marca-900">{matricula.programa.titulo}</p><p className="text-xs text-neutro-500">{matricula.user.nombre} {matricula.user.apellido} · {matricula.origen}</p></div><div className="text-right"><Insignia tono={matricula.estado === "completada" ? "exito" : "marca"}>{matricula.progresoPct}%</Insignia><p className="mt-1 text-xs text-neutro-500">{formatoFechaCorta(matricula.creadoEn)}</p></div></li>)}</ul></Tarjeta></div>
  </>;
}
