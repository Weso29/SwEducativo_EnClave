import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { requerirUsuario } from "@/lib/auth/session";
import { EncabezadoPagina } from "@/components/app/EncabezadoPagina";
import {
  Avatar,
  BotonEnlace,
  Insignia,
  Tarjeta,
  TarjetaCabecera,
} from "@/components/ui";
import { FormularioPerfil } from "@/components/perfil/FormularioPerfil";
import { IconoPremio } from "@/components/ui/Iconos";
import { formatoFecha, iniciales } from "@/lib/utils";

export const metadata: Metadata = { title: "Mi perfil" };
export const dynamic = "force-dynamic";

export default async function PaginaPerfil() {
  const usuario = await requerirUsuario();

  const [matriculas, certificados, diagnosticos, simulacros, ordenes] =
    await Promise.all([
      db.matricula.findMany({
        where: { userId: usuario.id },
        include: { programa: { select: { titulo: true, slug: true } } },
        orderBy: { creadoEn: "desc" },
      }),
      db.certificado.findMany({
        where: { userId: usuario.id },
        orderBy: { emitidoEn: "desc" },
      }),
      db.intentoDiagnostico.findMany({
        where: { userId: usuario.id },
        include: { cargo: { select: { nombre: true } } },
        orderBy: { creadoEn: "desc" },
      }),
      db.intentoSimulacro.findMany({
        where: { userId: usuario.id },
        include: { cargo: { select: { nombre: true } } },
        orderBy: { creadoEn: "desc" },
      }),
      db.orden.findMany({
        where: { userId: usuario.id },
        include: { programa: { select: { titulo: true } } },
        orderBy: { creadoEn: "desc" },
      }),
    ]);

  const activas = matriculas.filter((m) => m.estado === "activa");
  const completadas = matriculas.filter((m) => m.estado === "completada");

  return (
    <>
      <EncabezadoPagina sobretitulo="Mi cuenta" titulo="Mi perfil" />

      <div className="grid gap-6 lg:grid-cols-[320px_1fr] lg:items-start">
        {/* --------------------------------------------------- Identidad */}
        <div className="space-y-6">
          <Tarjeta className="p-6 text-center">
            <Avatar
              iniciales={iniciales(usuario.nombre, usuario.apellido)}
              tamano="lg"
              className="mx-auto size-20 text-xl"
            />
            <h2 className="mt-4 font-display text-xl font-semibold text-marca-900">
              {usuario.nombre} {usuario.apellido}
            </h2>
            <p className="mt-0.5 text-sm text-neutro-500">{usuario.email}</p>

            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <Insignia tono={usuario.rol === "admin" ? "acento" : "marca"}>
                {usuario.rol === "admin" ? "Administrador" : "Estudiante"}
              </Insignia>
              {usuario.ciudad ? <Insignia>{usuario.ciudad}</Insignia> : null}
            </div>

            {usuario.profesion ? (
              <p className="mt-3 text-sm text-neutro-600">{usuario.profesion}</p>
            ) : null}

            <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-neutro-200 pt-5">
              {[
                { k: "En curso", v: activas.length },
                { k: "Completados", v: completadas.length },
                { k: "Certificados", v: certificados.length },
              ].map((d) => (
                <div key={d.k} className="flex flex-col-reverse">
                  <dt className="mt-0.5 text-[11px] uppercase tracking-wide text-neutro-400">
                    {d.k}
                  </dt>
                  <dd className="font-display text-2xl font-bold tabular-nums text-marca-900">
                    {d.v}
                  </dd>
                </div>
              ))}
            </dl>
          </Tarjeta>

          {certificados.length > 0 ? (
            <Tarjeta>
              <TarjetaCabecera titulo="Certificados" />
              <ul className="divide-y divide-neutro-100">
                {certificados.map((c) => (
                  <li key={c.id}>
                    <Link
                      href={`/certificados/${c.codigo}`}
                      className="flex items-start gap-3 p-4 transition-colors hover:bg-neutro-50"
                    >
                      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-acento-50 text-acento-600">
                        <IconoPremio className="size-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium leading-snug text-marca-900">
                          {c.nombrePrograma}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-neutro-500">
                          {c.codigo}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </Tarjeta>
          ) : null}
        </div>

        {/* ------------------------------------------------------ Detalle */}
        <div className="min-w-0 space-y-6">
          <Tarjeta>
            <TarjetaCabecera
              titulo="Datos personales"
              descripcion="Estos datos aparecen en sus certificados"
            />
            <div className="p-5">
              <FormularioPerfil usuario={usuario} />
            </div>
          </Tarjeta>

          <Tarjeta>
            <TarjetaCabecera
              titulo="Formacion"
              accion={
                <BotonEnlace href="/mis-programas" variante="fantasma" tamano="sm">
                  Ver todo
                </BotonEnlace>
              }
            />
            {matriculas.length === 0 ? (
              <p className="p-5 text-sm text-neutro-500">
                Aun no tiene programas matriculados.
              </p>
            ) : (
              <div className="tabla-scroll">
                <table className="w-full min-w-[520px] text-sm">
                  <caption className="sr-only">Historial de formacion</caption>
                  <thead>
                    <tr className="border-b border-neutro-200 text-left">
                      {["Programa", "Estado", "Progreso", "Matricula"].map((h) => (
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
                    {matriculas.map((m) => (
                      <tr key={m.id}>
                        <td className="px-5 py-3.5 font-medium text-marca-800">
                          {m.programa.titulo}
                        </td>
                        <td className="px-5 py-3.5">
                          <Insignia
                            tono={m.estado === "completada" ? "exito" : "marca"}
                          >
                            {m.estado === "completada" ? "Completado" : "En curso"}
                          </Insignia>
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 tabular-nums text-neutro-600">
                          {m.progresoPct}%
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 text-neutro-600">
                          {formatoFecha(m.creadoEn)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Tarjeta>

          <Tarjeta>
            <TarjetaCabecera
              titulo="Resultados de concursos"
              descripcion="Diagnosticos y simulacros realizados"
            />
            {diagnosticos.length === 0 && simulacros.length === 0 ? (
              <p className="p-5 text-sm text-neutro-500">
                Aun no ha realizado diagnosticos ni simulacros.{" "}
                <Link
                  href="/ruta-al-cargo"
                  className="font-medium text-marca-600 underline underline-offset-2"
                >
                  Iniciar Ruta al Cargo
                </Link>
              </p>
            ) : (
              <div className="tabla-scroll">
                <table className="w-full min-w-[520px] text-sm">
                  <caption className="sr-only">Resultados de concursos</caption>
                  <thead>
                    <tr className="border-b border-neutro-200 text-left">
                      {["Tipo", "Cargo", "Puntaje", "IPC", "Fecha"].map((h) => (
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
                    {diagnosticos.map((d) => (
                      <tr key={d.id}>
                        <td className="px-5 py-3.5">
                          <Insignia tono="marca">Diagnostico</Insignia>
                        </td>
                        <td className="px-5 py-3.5 font-medium text-marca-800">
                          {d.cargo.nombre}
                        </td>
                        <td className="px-5 py-3.5 tabular-nums text-neutro-600">
                          {d.puntaje}/100
                        </td>
                        <td className="px-5 py-3.5 font-semibold tabular-nums text-marca-900">
                          {d.ipc}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 text-neutro-600">
                          {formatoFecha(d.creadoEn)}
                        </td>
                      </tr>
                    ))}
                    {simulacros.map((s) => (
                      <tr key={s.id}>
                        <td className="px-5 py-3.5">
                          <Insignia tono="info">Simulacro</Insignia>
                        </td>
                        <td className="px-5 py-3.5 font-medium text-marca-800">
                          {s.cargo.nombre}
                        </td>
                        <td className="px-5 py-3.5 tabular-nums text-neutro-600">
                          {s.puntaje}/100
                        </td>
                        <td className="px-5 py-3.5 text-neutro-400">--</td>
                        <td className="whitespace-nowrap px-5 py-3.5 text-neutro-600">
                          {formatoFecha(s.creadoEn)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Tarjeta>

          {ordenes.length > 0 ? (
            <Tarjeta>
              <TarjetaCabecera titulo="Historial de compras" />
              <ul className="divide-y divide-neutro-100">
                {ordenes.map((o) => (
                  <li
                    key={o.id}
                    className="flex flex-wrap items-center justify-between gap-3 p-5"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-marca-900">
                        {o.programa.titulo}
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-neutro-500">
                        {o.referencia} - {formatoFecha(o.creadoEn)}
                      </p>
                    </div>
                    <Insignia tono={o.estado === "pagada" ? "exito" : "alerta"}>
                      {o.estado === "pagada" ? "Pagada" : o.estado}
                    </Insignia>
                  </li>
                ))}
              </ul>
            </Tarjeta>
          ) : null}
        </div>
      </div>
    </>
  );
}
