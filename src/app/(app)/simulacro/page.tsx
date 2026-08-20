import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { requerirUsuario } from "@/lib/auth/session";
import { EncabezadoPagina } from "@/components/app/EncabezadoPagina";
import {
  BotonEnlace,
  EstadoVacio,
  Insignia,
  Tarjeta,
  TarjetaCabecera,
} from "@/components/ui";
import {
  IconoDiana,
  IconoFlechaDerecha,
  IconoReloj,
} from "@/components/ui/Iconos";
import { MINUTOS_SIMULACRO, PREGUNTAS_SIMULACRO } from "@/lib/concursos";
import { formatoDuracion, formatoFecha } from "@/lib/utils";

export const metadata: Metadata = { title: "Simulacros" };
export const dynamic = "force-dynamic";

export default async function PaginaSimulacros() {
  const usuario = await requerirUsuario();

  const [cargos, intentos] = await Promise.all([
    db.cargo.findMany({
      include: {
        convocatoria: { include: { entidad: true } },
        _count: { select: { preguntas: true } },
      },
    }),
    db.intentoSimulacro.findMany({
      where: { userId: usuario.id },
      include: { cargo: true },
      orderBy: { creadoEn: "desc" },
    }),
  ]);

  const mejor = intentos.length
    ? Math.max(...intentos.map((i) => i.puntaje))
    : null;
  const promedio = intentos.length
    ? Math.round(intentos.reduce((s, i) => s + i.puntaje, 0) / intentos.length)
    : null;

  return (
    <>
      <EncabezadoPagina
        sobretitulo="Ruta al Cargo 360"
        titulo="Simulacros"
        descripcion={`Practica cronometrada en condiciones equivalentes a la prueba: ${PREGUNTAS_SIMULACRO} preguntas en ${MINUTOS_SIMULACRO} minutos, con retroalimentacion detallada al finalizar.`}
      />

      {intentos.length > 0 ? (
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          {[
            { k: "Simulacros realizados", v: String(intentos.length) },
            { k: "Mejor puntaje", v: mejor !== null ? `${mejor}/100` : "--" },
            { k: "Promedio", v: promedio !== null ? `${promedio}/100` : "--" },
          ].map((kpi) => (
            <Tarjeta key={kpi.k} className="p-5">
              <p className="text-xs font-medium uppercase tracking-wide text-neutro-400">
                {kpi.k}
              </p>
              <p className="mt-1.5 font-display text-3xl font-bold tabular-nums text-marca-900">
                {kpi.v}
              </p>
            </Tarjeta>
          ))}
        </div>
      ) : null}

      <Tarjeta className="mb-6">
        <TarjetaCabecera
          titulo="Iniciar un simulacro"
          descripcion="Elija el cargo cuyo perfil de competencias quiere practicar"
        />
        <ul className="divide-y divide-neutro-100">
          {cargos.map((cargo) => (
            <li
              key={cargo.id}
              className="flex flex-wrap items-center justify-between gap-4 p-5"
            >
              <div className="min-w-0 flex-1">
                <div className="mb-1.5 flex flex-wrap items-center gap-2">
                  <Insignia tono="marca">
                    {cargo.convocatoria.entidad.nombre}
                  </Insignia>
                  <Insignia>{cargo._count.preguntas} preguntas</Insignia>
                </div>
                <p className="font-medium text-marca-900">{cargo.nombre}</p>
                <p className="mt-0.5 text-xs text-neutro-500">
                  {cargo.convocatoria.nombre}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className="hidden items-center gap-1.5 text-sm text-neutro-500 sm:flex">
                  <IconoReloj className="size-4" />
                  {MINUTOS_SIMULACRO} min
                </span>
                <BotonEnlace href={`/simulacro/${cargo.slug}`}>
                  Comenzar
                  <IconoFlechaDerecha className="size-[18px]" />
                </BotonEnlace>
              </div>
            </li>
          ))}
        </ul>
      </Tarjeta>

      <Tarjeta>
        <TarjetaCabecera titulo="Historial de intentos" />
        {intentos.length === 0 ? (
          <div className="p-5">
            <EstadoVacio
              icono={<IconoDiana className="size-5" />}
              titulo="Aun no ha realizado simulacros"
              descripcion="La practica cronometrada es el factor que mas mueve su IPC. Elija un cargo arriba para comenzar."
            />
          </div>
        ) : (
          <div className="tabla-scroll">
            <table className="w-full min-w-[560px] text-sm">
              <caption className="sr-only">Historial de simulacros</caption>
              <thead>
                <tr className="border-b border-neutro-200 text-left">
                  {["Fecha", "Cargo", "Aciertos", "Tiempo", "Puntaje", ""].map(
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
                {intentos.map((i) => (
                  <tr key={i.id}>
                    <td className="whitespace-nowrap px-5 py-3.5 text-neutro-600">
                      {formatoFecha(i.creadoEn)}
                    </td>
                    <td className="px-5 py-3.5 font-medium text-marca-800">
                      {i.cargo.nombre}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 tabular-nums text-neutro-600">
                      {i.correctas}/{i.total}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 tabular-nums text-neutro-600">
                      {formatoDuracion(i.segundosUsados)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="font-display text-lg font-bold tabular-nums text-marca-900">
                        {i.puntaje}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right">
                      <Link
                        href={`/simulacro/resultado/${i.id}`}
                        className="font-medium text-marca-600 hover:text-marca-800"
                      >
                        Ver detalle
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Tarjeta>
    </>
  );
}
