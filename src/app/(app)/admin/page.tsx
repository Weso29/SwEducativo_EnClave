import type { Metadata } from "next";
import { db } from "@/lib/db";
import { EncabezadoPagina } from "@/components/app/EncabezadoPagina";
import { BotonEnlace, Insignia, Tarjeta } from "@/components/ui";
import { IconoDocumento, IconoLibro, IconoPremio, IconoUsuario } from "@/components/ui/Iconos";
import { formatoCOP, formatoFechaCorta } from "@/lib/utils";

export const metadata: Metadata = { title: "Administración" };
export const dynamic = "force-dynamic";

const MODULOS = [
  { href: "/admin/programas", titulo: "Programas", descripcion: "Crear, editar y controlar la publicación del catálogo." },
  { href: "/admin/expertos", titulo: "Expertos", descripcion: "Mantener perfiles, áreas y disponibilidad de docentes." },
  { href: "/admin/observatorio", titulo: "Observatorio", descripcion: "Publicar análisis jurídicos con fuente y trazabilidad." },
  { href: "/admin/preguntas", titulo: "Banco de preguntas", descripcion: "Gestionar contenido de diagnósticos y simulacros." },
  { href: "/admin/usuarios", titulo: "Usuarios y matrículas", descripcion: "Consultar cuentas y asignar programas manualmente." },
  { href: "/admin/certificados", titulo: "Certificados", descripcion: "Auditar certificados emitidos y su verificación pública." },
];

export default async function PaginaAdmin() {
  const [usuarios, matriculas, certificados, publicaciones, programas, preguntas, ordenes, recientes] = await Promise.all([
    db.user.count(), db.matricula.count(), db.certificado.count(), db.publicacion.count(),
    db.programa.count(), db.pregunta.count(), db.orden.findMany({ where: { estado: "pagada" }, select: { montoCOP: true } }),
    db.matricula.findMany({ take: 5, orderBy: { creadoEn: "desc" }, include: { user: true, programa: true } }),
  ]);
  const ingresos = ordenes.reduce((total, orden) => total + orden.montoCOP, 0);
  const kpis = [
    { icono: IconoUsuario, etiqueta: "Usuarios", valor: usuarios },
    { icono: IconoLibro, etiqueta: "Matrículas", valor: matriculas },
    { icono: IconoPremio, etiqueta: "Certificados", valor: certificados },
    { icono: IconoDocumento, etiqueta: "Publicaciones", valor: publicaciones },
  ];
  return (
    <>
      <EncabezadoPagina sobretitulo="Centro de gestión" titulo="Administración ENCLAVE" descripcion="Contenido, operación académica y trazabilidad de la plataforma desde un solo lugar." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map(({ icono: Icono, etiqueta, valor }) => (
          <Tarjeta key={etiqueta} className="p-5"><div className="flex items-start justify-between"><div><p className="text-xs font-semibold uppercase tracking-wide text-neutro-500">{etiqueta}</p><p className="mt-2 font-display text-3xl font-semibold text-marca-900">{valor}</p></div><span className="rounded-lg bg-marca-50 p-2 text-marca-700"><Icono /></span></div></Tarjeta>
        ))}
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <Tarjeta className="p-5"><p className="text-sm text-neutro-500">Programas registrados</p><p className="mt-1 text-2xl font-semibold text-marca-900">{programas}</p></Tarjeta>
        <Tarjeta className="p-5"><p className="text-sm text-neutro-500">Preguntas disponibles</p><p className="mt-1 text-2xl font-semibold text-marca-900">{preguntas}</p></Tarjeta>
        <Tarjeta className="p-5"><p className="text-sm text-neutro-500">Ingresos registrados</p><p className="mt-1 text-2xl font-semibold text-marca-900">{formatoCOP(ingresos)}</p></Tarjeta>
      </div>
      <section className="mt-8">
        <h2 className="font-display text-xl font-semibold text-marca-900">Gestión del producto</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {MODULOS.map((modulo) => <Tarjeta key={modulo.href} className="flex flex-col p-5"><h3 className="font-semibold text-marca-900">{modulo.titulo}</h3><p className="mt-2 flex-1 text-sm leading-relaxed text-neutro-600">{modulo.descripcion}</p><BotonEnlace href={modulo.href} variante="fantasma" className="mt-4 self-start px-0">Gestionar →</BotonEnlace></Tarjeta>)}
        </div>
      </section>
      <section className="mt-8">
        <h2 className="font-display text-xl font-semibold text-marca-900">Actividad reciente</h2>
        <Tarjeta className="mt-4 overflow-hidden">
          <ul className="divide-y divide-neutro-100">
            {recientes.map((matricula) => <li key={matricula.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"><div><p className="text-sm font-medium text-marca-900">{matricula.user.nombre} {matricula.user.apellido}</p><p className="text-xs text-neutro-500">{matricula.programa.titulo} · {formatoFechaCorta(matricula.creadoEn)}</p></div><Insignia tono={matricula.estado === "completada" ? "exito" : "marca"}>{matricula.estado}</Insignia></li>)}
          </ul>
        </Tarjeta>
      </section>
    </>
  );
}
