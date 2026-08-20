import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { requerirAdmin } from "@/lib/auth/session";
import { EncabezadoPagina } from "@/components/app/EncabezadoPagina";
import { Aviso, Insignia, Tarjeta, TarjetaCabecera } from "@/components/ui";
import { ETIQUETA_TIPO } from "@/components/catalogo/TarjetaPrograma";
import {
  IconoDiana,
  IconoDocumento,
  IconoLibro,
  IconoPremio,
  IconoUsuario,
} from "@/components/ui/Iconos";
import { formatoCOP, formatoFecha } from "@/lib/utils";

export const metadata: Metadata = { title: "Administracion" };
export const dynamic = "force-dynamic";

export default async function PaginaAdmin() {
  await requerirAdmin();

  const [
    programas,
    usuarios,
    matriculas,
    ordenes,
    certificados,
    publicaciones,
    intentos,
  ] = await Promise.all([
    db.programa.findMany({
      include: {
        experto: { select: { nombre: true } },
        _count: { select: { matriculas: true } },
      },
      orderBy: { creadoEn: "asc" },
    }),
    db.user.findMany({
      include: { _count: { select: { matriculas: true, certificados: true } } },
      orderBy: { creadoEn: "desc" },
    }),
    db.matricula.findMany({
      include: {
        user: { select: { nombre: true, apellido: true, email: true } },
        programa: { select: { titulo: true } },
      },
      orderBy: { creadoEn: "desc" },
      take: 10,
    }),
    db.orden.findMany({ where: { estado: "pagada" } }),
    db.certificado.count(),
    db.publicacion.count(),
    db.intentoSimulacro.findMany({ select: { puntaje: true } }),
  ]);

  const ingresos = ordenes.reduce((s, o) => s + o.montoCOP, 0);
  const progresoMedio =
    matriculas.length > 0
      ? Math.round(
          (await db.matricula.aggregate({ _avg: { progresoPct: true } }))._avg
            .progresoPct ?? 0,
        )
      : 0;
  const promedioSimulacros =
    intentos.length > 0
      ? Math.round(intentos.reduce((s, i) => s + i.puntaje, 0) / intentos.length)
      : 0;

  const totalMatriculas = await db.matricula.count();

  return (
    <>
      <EncabezadoPagina
        sobretitulo="Administracion"
        titulo="Panel de control"
        descripcion="Vista consolidada del catalogo, los usuarios y la actividad de la plataforma."
      />

      <Aviso tono="info" className="mb-6" titulo="Alcance de esta seccion">
        El prototipo no incluye un back office completo: la gestion editorial y
        academica se apoya en las capacidades nativas del gestor de contenidos y
        del LMS. Aqui se muestran los indicadores necesarios para la
        demostracion comercial.
      </Aviso>

      {/* --------------------------------------------------- Indicadores */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            icono: IconoUsuario,
            k: "Usuarios registrados",
            v: String(usuarios.length),
          },
          { icono: IconoLibro, k: "Matriculas", v: String(totalMatriculas) },
          {
            icono: IconoPremio,
            k: "Certificados emitidos",
            v: String(certificados),
          },
          {
            icono: IconoDocumento,
            k: "Publicaciones",
            v: String(publicaciones),
          },
        ].map((kpi) => (
          <Tarjeta key={kpi.k} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wide text-neutro-400">
                  {kpi.k}
                </p>
                <p className="mt-1.5 font-display text-3xl font-bold tabular-nums text-marca-900">
                  {kpi.v}
                </p>
              </div>
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-marca-50 text-marca-600">
                <kpi.icono className="size-[18px]" />
              </span>
            </div>
          </Tarjeta>
        ))}
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {[
          {
            k: "Ingresos registrados",
            v: formatoCOP(ingresos),
            pie: `${ordenes.length} ordenes pagadas (demostracion)`,
          },
          {
            k: "Progreso medio",
            v: `${progresoMedio}%`,
            pie: "Promedio de todas las matriculas",
          },
          {
            k: "Promedio en simulacros",
            v: `${promedioSimulacros}/100`,
            pie: `${intentos.length} intentos registrados`,
          },
        ].map((kpi) => (
          <Tarjeta key={kpi.k} className="p-5">
            <p className="text-xs font-medium uppercase tracking-wide text-neutro-400">
              {kpi.k}
            </p>
            <p className="mt-1.5 font-display text-2xl font-bold text-marca-900">
              {kpi.v}
            </p>
            <p className="mt-1 text-xs text-neutro-500">{kpi.pie}</p>
          </Tarjeta>
        ))}
      </div>

      {/* ------------------------------------------------------ Programas */}
      <Tarjeta className="mb-6">
        <TarjetaCabecera
          titulo="Catalogo de programas"
          descripcion={`${programas.length} programas publicados`}
        />
        <div className="tabla-scroll">
          <table className="w-full min-w-[720px] text-sm">
            <caption className="sr-only">Programas del catalogo</caption>
            <thead>
              <tr className="border-b border-neutro-200 text-left">
                {["Programa", "Tipo", "Docente", "Precio", "Matriculas", "Estado"].map(
                  (h) => (
                    <th
                      key={h}
                      scope="col"
                      className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-neutro-400"
                    >
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-neutro-100">
              {programas.map((p) => (
                <tr key={p.id}>
                  <td className="px-5 py-3.5">
                    <Link
                      href={`/programas/${p.slug}`}
                      className="font-medium text-marca-800 hover:text-marca-600"
                    >
                      {p.titulo}
                    </Link>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-neutro-600">
                    {ETIQUETA_TIPO[p.tipo] ?? p.tipo}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-neutro-600">
                    {p.experto.nombre}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 tabular-nums text-neutro-600">
                    {p.gratuito ? "Gratuito" : formatoCOP(p.precioCOP)}
                  </td>
                  <td className="px-5 py-3.5 tabular-nums text-neutro-600">
                    {p._count.matriculas}
                  </td>
                  <td className="px-5 py-3.5">
                    <Insignia tono={p.publicado ? "exito" : "neutro"}>
                      {p.publicado ? "Publicado" : "Borrador"}
                    </Insignia>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Tarjeta>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* -------------------------------------------------- Usuarios */}
        <Tarjeta>
          <TarjetaCabecera
            titulo="Usuarios"
            descripcion={`${usuarios.length} cuentas registradas`}
          />
          <div className="tabla-scroll">
            <table className="w-full min-w-[440px] text-sm">
              <caption className="sr-only">Usuarios registrados</caption>
              <thead>
                <tr className="border-b border-neutro-200 text-left">
                  {["Usuario", "Rol", "Programas", "Registro"].map((h) => (
                    <th
                      key={h}
                      scope="col"
                      className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-neutro-400"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-neutro-100">
                {usuarios.map((u) => (
                  <tr key={u.id}>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-marca-800">
                        {u.nombre} {u.apellido}
                      </p>
                      <p className="text-xs text-neutro-500">{u.email}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <Insignia tono={u.rol === "admin" ? "acento" : "marca"}>
                        {u.rol === "admin" ? "Admin" : "Estudiante"}
                      </Insignia>
                    </td>
                    <td className="px-5 py-3.5 tabular-nums text-neutro-600">
                      {u._count.matriculas}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-neutro-600">
                      {formatoFecha(u.creadoEn)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Tarjeta>

        {/* ------------------------------------------------ Matriculas */}
        <Tarjeta>
          <TarjetaCabecera
            titulo="Matriculas recientes"
            descripcion="Ultimas inscripciones registradas"
          />
          <ul className="divide-y divide-neutro-100">
            {matriculas.map((m) => (
              <li
                key={m.id}
                className="flex flex-wrap items-center justify-between gap-3 p-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-marca-900">
                    {m.programa.titulo}
                  </p>
                  <p className="mt-0.5 text-xs text-neutro-500">
                    {m.user.nombre} {m.user.apellido} - {formatoFecha(m.creadoEn)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Insignia tono={m.estado === "completada" ? "exito" : "marca"}>
                    {m.progresoPct}%
                  </Insignia>
                </div>
              </li>
            ))}
          </ul>
        </Tarjeta>
      </div>

      <Tarjeta className="mt-6 p-5">
        <div className="flex items-start gap-3">
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-marca-50 text-marca-600">
            <IconoDiana className="size-[18px]" />
          </span>
          <div>
            <h2 className="font-display text-base font-semibold text-marca-900">
              Gestion de contenidos
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-neutro-600">
              Los programas, el curso de demostracion, el banco de preguntas y
              las publicaciones del Observatorio se cargan desde el seed
              reproducible del repositorio (<code className="font-mono text-xs">npm run seed</code>).
              La edicion en linea es una vertical posterior; el modelo de datos
              ya la soporta.
            </p>
          </div>
        </div>
      </Tarjeta>
    </>
  );
}
