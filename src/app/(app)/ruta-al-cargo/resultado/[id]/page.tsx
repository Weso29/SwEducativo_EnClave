import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requerirUsuario } from "@/lib/auth/session";
import { EncabezadoPagina } from "@/components/app/EncabezadoPagina";
import {
  BotonEnlace,
  Insignia,
  Tarjeta,
  TarjetaCabecera,
} from "@/components/ui";
import { MedidorIPC, BarraCompetencia } from "@/components/concursos/MedidorIPC";
import {
  IconoCheckCirculo,
  IconoDiana,
  IconoFlechaDerecha,
  IconoGrafico,
} from "@/components/ui/Iconos";
import {
  calcularIPC,
  interpretacionIPC,
  separarFortalezasYBrechas,
  PESOS_IPC,
  type ResultadoCompetencia,
} from "@/lib/ipc";
import { formatoCOP, formatoFecha, parseJSON } from "@/lib/utils";

export const metadata: Metadata = { title: "Resultado del diagnostico" };
export const dynamic = "force-dynamic";

export default async function PaginaResultado({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const usuario = await requerirUsuario();

  const intento = await db.intentoDiagnostico.findUnique({
    where: { id },
    include: {
      cargo: { include: { convocatoria: { include: { entidad: true } } } },
    },
  });

  // Un intento solo lo ve su autor.
  if (!intento || intento.userId !== usuario.id) notFound();

  const competencias = parseJSON<ResultadoCompetencia[]>(
    intento.porCompetencia,
    [],
  );
  const { fortalezas, brechas } = separarFortalezasYBrechas(competencias);

  // Se recalcula el desglose para poder mostrar los tres factores del indice.
  const matriculas = await db.matricula.findMany({
    where: { userId: usuario.id },
    select: { progresoPct: true },
  });
  const cobertura =
    matriculas.length === 0
      ? 0
      : Math.round(
          matriculas.reduce((s, m) => s + m.progresoPct, 0) / matriculas.length,
        );
  const intentos = await db.intentoDiagnostico.count({
    where: { userId: usuario.id, creadoEn: { lte: intento.creadoEn } },
  });

  const detalle = calcularIPC({
    competencias,
    coberturaFormativa: cobertura,
    intentosRealizados: intentos,
  });

  const recomendados = await db.programa.findMany({
    where: {
      publicado: true,
      OR: [
        { tipo: "concurso" },
        { area: "Derecho procesal" },
        { area: "Concursos de meritos" },
      ],
    },
    include: { experto: { select: { nombre: true } } },
    take: 3,
  });

  return (
    <>
      <EncabezadoPagina
        volver={{ href: "/ruta-al-cargo", etiqueta: "Ruta al Cargo" }}
        sobretitulo={`${intento.cargo.convocatoria.entidad.nombre} - ${intento.cargo.convocatoria.nombre}`}
        titulo="Resultado de su diagnostico"
        descripcion={`${intento.cargo.nombre} - ${formatoFecha(intento.creadoEn)}`}
      />

      {/* ------------------------------------------------- Cifras generales */}
      <Tarjeta className="mb-6 overflow-hidden">
        <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[auto_1fr] lg:items-center">
          <div className="flex justify-center">
            <MedidorIPC valor={intento.ipc} tamano={188} />
          </div>

          <div className="min-w-0">
            <h2 className="font-display text-2xl font-semibold text-marca-900">
              Su indice de preparacion es {intento.ipc} sobre 100
            </h2>
            <p className="mt-2.5 text-[15px] leading-relaxed text-neutro-700">
              {interpretacionIPC(intento.ipc)}
            </p>
            <p className="mt-3 rounded-md border border-acento-100 bg-acento-50 px-3 py-2 text-xs leading-relaxed text-acento-700">
              El IPC es un indicador interno de orientación formativa de ENCLAVE. No es una medición oficial ni predice el resultado de una convocatoria.
            </p>

            <dl className="mt-6 grid gap-4 sm:grid-cols-3">
              {[
                {
                  k: "Desempeno",
                  v: detalle.desempeno,
                  peso: PESOS_IPC.desempeno,
                  ayuda: "Ponderado por competencia",
                },
                {
                  k: "Cobertura formativa",
                  v: detalle.cobertura,
                  peso: PESOS_IPC.cobertura,
                  ayuda: "Avance en sus programas",
                },
                {
                  k: "Consistencia",
                  v: detalle.consistencia,
                  peso: PESOS_IPC.consistencia,
                  ayuda:
                    intentos === 1
                      ? "1 intento realizado"
                      : `${intentos} intentos realizados`,
                },
              ].map((f) => (
                <div
                  key={f.k}
                  className="rounded-lg border border-neutro-200 bg-neutro-50 p-4"
                >
                  <dt className="text-xs font-medium uppercase tracking-wide text-neutro-400">
                    {f.k}
                  </dt>
                  <dd>
                    <span className="mt-1 block font-display text-2xl font-bold tabular-nums text-marca-900">
                      {f.v}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-neutro-500">
                      {f.ayuda} - pesa {Math.round(f.peso * 100)}%
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutro-200 bg-neutro-50 px-6 py-4">
          <p className="text-sm text-neutro-600">
            Puntaje de la prueba:{" "}
            <span className="font-semibold tabular-nums text-marca-900">
              {intento.puntaje}/100
            </span>
          </p>
          <Link
            href="/ruta-al-cargo#ipc"
            className="text-sm font-medium text-marca-600 hover:text-marca-800"
          >
            Como se calcula el IPC
          </Link>
        </div>
      </Tarjeta>

      {/* --------------------------------------------- Detalle por competencia */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Tarjeta>
            <TarjetaCabecera
              titulo="Resultado por competencia"
              descripcion="El peso indica cuanto aporta cada competencia al perfil del cargo"
            />
            <div className="space-y-4 p-5">
              {competencias.map((c) => (
                <BarraCompetencia
                  key={c.clave}
                  nombre={c.nombre}
                  pct={c.pct}
                  aciertos={c.aciertos}
                  total={c.total}
                  peso={c.peso}
                />
              ))}
            </div>
          </Tarjeta>

          <Tarjeta>
            <TarjetaCabecera
              titulo="Recomendacion de estudio"
              descripcion="Priorizada por brecha y por peso en la prueba"
            />
            <div className="p-5">
              <p className="mb-5 rounded-md bg-marca-50 p-4 text-sm leading-relaxed text-marca-800">
                {brechas.length > 0 ? (
                  <>
                    Concentre las proximas dos semanas en{" "}
                    <strong>{brechas[0].nombre.toLowerCase()}</strong>
                    {brechas[1] ? (
                      <>
                        {" "}
                        y <strong>{brechas[1].nombre.toLowerCase()}</strong>
                      </>
                    ) : null}
                    . Es donde pierde mas puntaje ponderado. Repita el
                    diagnostico al cerrar ese ciclo para medir el desplazamiento.
                  </>
                ) : (
                  <>
                    Su desempeno es homogeneo entre competencias. Mantenga el
                    ritmo con simulacros cronometrados y repita el diagnostico en
                    dos semanas.
                  </>
                )}
              </p>

              <ol className="divide-y divide-neutro-100 rounded-lg border border-neutro-200">
                {recomendados.map((p, i) => (
                  <li key={p.id}>
                    <Link
                      href={`/programas/${p.slug}`}
                      className="flex items-start gap-4 p-4 transition-colors hover:bg-neutro-50"
                    >
                      <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-acento-100 text-xs font-bold text-acento-700">
                        {i + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium leading-snug text-marca-900">
                          {p.titulo}
                        </p>
                        <p className="mt-1 text-xs text-neutro-500">
                          {p.experto.nombre} - {p.intensidad} horas -{" "}
                          {p.gratuito ? "Gratuito" : formatoCOP(p.precioCOP)}
                        </p>
                      </div>
                      <IconoFlechaDerecha className="mt-1 size-4 shrink-0 text-neutro-400" />
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          </Tarjeta>
        </div>

        <div className="space-y-6">
          <Tarjeta>
            <TarjetaCabecera titulo="Fortalezas" />
            <ul className="space-y-3 p-5">
              {fortalezas.map((f) => (
                <li key={f.clave} className="flex items-start gap-2.5">
                  <IconoCheckCirculo className="mt-0.5 size-[18px] shrink-0 text-exito-500" />
                  <div>
                    <p className="text-sm font-medium text-marca-800">{f.nombre}</p>
                    <p className="text-xs text-neutro-500">
                      {f.aciertos}/{f.total} correctas - {f.pct}%
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Tarjeta>

          <Tarjeta>
            <TarjetaCabecera titulo="Brechas por cerrar" />
            <ul className="space-y-3 p-5">
              {brechas.map((b) => (
                <li key={b.clave} className="flex items-start gap-2.5">
                  <IconoDiana className="mt-0.5 size-[18px] shrink-0 text-alerta-500" />
                  <div>
                    <p className="text-sm font-medium text-marca-800">{b.nombre}</p>
                    <p className="text-xs text-neutro-500">
                      {b.aciertos}/{b.total} correctas - {b.pct}%
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Tarjeta>

          <Tarjeta className="p-5">
            <span className="inline-flex size-10 items-center justify-center rounded-lg bg-marca-50 text-marca-600">
              <IconoGrafico className="size-5" />
            </span>
            <h3 className="mt-3.5 font-display text-lg font-semibold text-marca-900">
              Siguiente paso
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-neutro-600">
              El simulacro cronometrado es el factor que mas mueve su indice.
              Reproduce las condiciones de tiempo de la prueba real.
            </p>
            <BotonEnlace
              href={`/simulacro/${intento.cargo.slug}`}
              className="mt-4 w-full"
            >
              Realizar simulacro
              <IconoFlechaDerecha className="size-[18px]" />
            </BotonEnlace>
          </Tarjeta>

          <Insignia tono="neutro" className="w-full justify-center py-2">
            Resultado sobre contenido de demostracion
          </Insignia>
        </div>
      </div>
    </>
  );
}
