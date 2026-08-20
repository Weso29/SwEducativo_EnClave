import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { obtenerUsuario } from "@/lib/auth/session";
import { EncabezadoPagina } from "@/components/app/EncabezadoPagina";
import {
  BotonEnlace,
  Insignia,
  Tarjeta,
  TarjetaCabecera,
  TitularSeccion,
} from "@/components/ui";
import { MedidorIPC, BarraCompetencia } from "@/components/concursos/MedidorIPC";
import { SelectorCargo } from "@/components/concursos/SelectorCargo";
import {
  IconoBrujula,
  IconoCheckCirculo,
  IconoDiana,
  IconoFlechaDerecha,
  IconoGrafico,
} from "@/components/ui/Iconos";
import {
  interpretacionIPC,
  separarFortalezasYBrechas,
  PESOS_IPC,
  type ResultadoCompetencia,
} from "@/lib/ipc";
import { formatoCOP, formatoFecha, parseJSON, tiempoRelativo } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Ruta al Cargo 360",
  description:
    "Diagnostico por competencias, plan de estudio priorizado, simulacros e indice IPC.",
};

export const dynamic = "force-dynamic";

const PASOS = [
  {
    titulo: "Entidad y convocatoria",
    texto: "Elija el proceso al que se presenta y el cargo concreto.",
  },
  {
    titulo: "Diagnostico",
    texto: "Responda la prueba por competencias del perfil del cargo.",
  },
  {
    titulo: "Resultado e IPC",
    texto: "Reciba su indice, sus fortalezas y sus brechas reales.",
  },
  {
    titulo: "Plan de estudio",
    texto: "Programas priorizados segun donde pierde mas puntaje.",
  },
  {
    titulo: "Simulacro",
    texto: "Practique cronometrado y mida su desplazamiento.",
  },
];

export default async function PaginaRutaAlCargo() {
  const usuario = await obtenerUsuario();

  const entidades = await db.entidad.findMany({
    include: {
      convocatorias: {
        include: {
          cargos: {
            include: { _count: { select: { preguntas: true } } },
          },
        },
      },
    },
  });

  const diagnostico = usuario
    ? await db.intentoDiagnostico.findFirst({
        where: { userId: usuario.id },
        include: {
          cargo: { include: { convocatoria: { include: { entidad: true } } } },
        },
        orderBy: { creadoEn: "desc" },
      })
    : null;

  const simulacros = usuario
    ? await db.intentoSimulacro.findMany({
        where: { userId: usuario.id },
        orderBy: { creadoEn: "desc" },
        take: 3,
      })
    : [];

  const competencias = diagnostico
    ? parseJSON<ResultadoCompetencia[]>(diagnostico.porCompetencia, [])
    : [];
  const { fortalezas, brechas } = separarFortalezasYBrechas(competencias);

  // Plan de estudio: programas relacionados con las areas donde hay brecha.
  const recomendados = diagnostico
    ? await db.programa.findMany({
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
      })
    : [];

  return (
    <>
      <EncabezadoPagina
        sobretitulo="Ruta al Cargo 360"
        titulo={
          diagnostico
            ? "Su ruta hacia el cargo"
            : "De la convocatoria al cargo, con un plan que se ajusta a usted"
        }
        descripcion={
          diagnostico
            ? "Su preparacion medida por competencias, con el plan priorizado segun sus brechas."
            : "Elija la entidad y el cargo, responda el diagnostico y reciba un plan de estudio construido sobre sus brechas reales."
        }
      />

      {/* -------------------------------------------- Estado del aspirante */}
      {diagnostico ? (
        <div className="mb-8 grid gap-6 lg:grid-cols-[320px_1fr] lg:items-start">
          <Tarjeta className="p-6 text-center">
            <MedidorIPC valor={diagnostico.ipc} tamano={168} />

            <p className="mt-4 font-display text-lg font-semibold text-marca-900">
              {diagnostico.cargo.nombre}
            </p>
            <p className="text-sm text-neutro-500">
              {diagnostico.cargo.convocatoria.entidad.nombre}
            </p>

            <p className="mt-4 rounded-md bg-neutro-50 p-3 text-left text-xs leading-relaxed text-neutro-600">
              {interpretacionIPC(diagnostico.ipc)}
            </p>

            <p className="mt-4 text-xs text-neutro-400">
              Diagnostico {tiempoRelativo(diagnostico.creadoEn)}
            </p>

            <div className="mt-5 space-y-2">
              <BotonEnlace
                href={`/ruta-al-cargo/resultado/${diagnostico.id}`}
                className="w-full"
              >
                Ver resultado completo
              </BotonEnlace>
              <BotonEnlace
                href={`/ruta-al-cargo/diagnostico/${diagnostico.cargo.slug}`}
                variante="secundario"
                className="w-full"
              >
                Repetir diagnostico
              </BotonEnlace>
            </div>
          </Tarjeta>

          <div className="space-y-6">
            <Tarjeta>
              <TarjetaCabecera
                titulo="Desempeno por competencia"
                descripcion="Cada competencia pesa distinto en la prueba del cargo"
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

            <div className="grid gap-6 sm:grid-cols-2">
              <Tarjeta>
                <TarjetaCabecera titulo="Fortalezas" />
                <ul className="space-y-2.5 p-5">
                  {fortalezas.map((f) => (
                    <li key={f.clave} className="flex items-start gap-2.5">
                      <IconoCheckCirculo className="mt-0.5 size-[18px] shrink-0 text-exito-500" />
                      <div>
                        <p className="text-sm font-medium text-marca-800">
                          {f.nombre}
                        </p>
                        <p className="text-xs text-neutro-500">{f.pct}% de acierto</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </Tarjeta>

              <Tarjeta>
                <TarjetaCabecera titulo="Brechas por cerrar" />
                <ul className="space-y-2.5 p-5">
                  {brechas.map((b) => (
                    <li key={b.clave} className="flex items-start gap-2.5">
                      <IconoDiana className="mt-0.5 size-[18px] shrink-0 text-alerta-500" />
                      <div>
                        <p className="text-sm font-medium text-marca-800">
                          {b.nombre}
                        </p>
                        <p className="text-xs text-neutro-500">{b.pct}% de acierto</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </Tarjeta>
            </div>

            {recomendados.length > 0 ? (
              <Tarjeta>
                <TarjetaCabecera
                  titulo="Plan de estudio recomendado"
                  descripcion={`Priorizado por sus brechas en ${brechas.map((b) => b.nombre.toLowerCase()).join(" y ")}`}
                />
                <ol className="divide-y divide-neutro-100">
                  {recomendados.map((p, i) => (
                    <li key={p.id}>
                      <Link
                        href={`/programas/${p.slug}`}
                        className="flex items-start gap-4 p-5 transition-colors hover:bg-neutro-50"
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
              </Tarjeta>
            ) : null}

            <Tarjeta>
              <TarjetaCabecera
                titulo="Simulacros realizados"
                accion={
                  <BotonEnlace href="/simulacro" tamano="sm">
                    Nuevo simulacro
                  </BotonEnlace>
                }
              />
              {simulacros.length === 0 ? (
                <p className="p-5 text-sm text-neutro-500">
                  Aun no ha realizado simulacros. La practica cronometrada es el
                  factor que mas mueve su IPC.
                </p>
              ) : (
                <ul className="divide-y divide-neutro-100">
                  {simulacros.map((s) => (
                    <li
                      key={s.id}
                      className="flex flex-wrap items-center justify-between gap-3 p-5"
                    >
                      <div>
                        <p className="text-sm font-medium text-marca-900">
                          {s.correctas} de {s.total} correctas
                        </p>
                        <p className="mt-0.5 text-xs text-neutro-500">
                          {formatoFecha(s.creadoEn)} -{" "}
                          {Math.round(s.segundosUsados / 60)} minutos
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-display text-2xl font-bold tabular-nums text-marca-900">
                          {s.puntaje}
                        </span>
                        <Link
                          href={`/simulacro/resultado/${s.id}`}
                          className="text-sm font-medium text-marca-600 hover:text-marca-800"
                        >
                          Ver detalle
                        </Link>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Tarjeta>
          </div>
        </div>
      ) : null}

      {/* ------------------------------------------- Selector de cargo */}
      <Tarjeta className="mb-8">
        <TarjetaCabecera
          titulo={diagnostico ? "Cambiar de cargo" : "Seleccione su objetivo"}
          descripcion="Entidad, convocatoria y cargo definen el perfil de competencias que se evalua."
        />
        <div className="p-5">
          <SelectorCargo
            entidades={entidades.map((e) => ({
              slug: e.slug,
              nombre: e.nombre,
              descripcion: e.descripcion,
              convocatorias: e.convocatorias.map((c) => ({
                slug: c.slug,
                nombre: c.nombre,
                estado: c.estado,
                fechaCierre: formatoFecha(c.fechaCierre),
                vacantes: c.vacantes,
                cargos: c.cargos.map((g) => ({
                  slug: g.slug,
                  nombre: g.nombre,
                  grado: g.grado,
                  vacantes: g.vacantes,
                  salario: formatoCOP(g.salarioCOP),
                  perfil: g.perfil,
                  preguntas: g._count.preguntas,
                })),
              })),
            }))}
            autenticado={Boolean(usuario)}
          />
        </div>
      </Tarjeta>

      {/* ---------------------------------------------- Como funciona / IPC */}
      {!diagnostico ? (
        <Tarjeta className="mb-8">
          <TarjetaCabecera titulo="Como funciona" />
          <ol className="grid gap-5 p-5 sm:grid-cols-2 lg:grid-cols-5">
            {PASOS.map((paso, i) => (
              <li key={paso.titulo}>
                <span className="inline-flex size-8 items-center justify-center rounded-full bg-marca-700 text-sm font-bold text-white">
                  {i + 1}
                </span>
                <h3 className="mt-3 text-sm font-semibold text-marca-900">
                  {paso.titulo}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-neutro-600">
                  {paso.texto}
                </p>
              </li>
            ))}
          </ol>
        </Tarjeta>
      ) : null}

      <Tarjeta id="ipc">
        <TarjetaCabecera
          titulo="Que es el IPC"
          descripcion="Indice de Preparacion para el Concurso"
        />
        <div className="p-5">
          <p className="text-[15px] leading-relaxed text-neutro-700">
            El IPC resume en un numero de 0 a 100 su posicion actual frente al
            perfil del cargo. Es un modelo determinista y documentado: la misma
            informacion produce siempre el mismo indice, y la formula puede
            sustituirse sin afectar ninguna pantalla.
          </p>
          <p className="mt-3 text-sm font-medium leading-relaxed text-marca-700">
            Es un indicador interno de orientación formativa; no corresponde a una métrica oficial de las entidades convocantes ni garantiza resultados.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {[
              {
                icono: IconoGrafico,
                peso: PESOS_IPC.desempeno,
                titulo: "Desempeno",
                texto:
                  "Resultado del ultimo diagnostico o simulacro, ponderado por el peso de cada competencia en el cargo.",
              },
              {
                icono: IconoBrujula,
                peso: PESOS_IPC.cobertura,
                titulo: "Cobertura formativa",
                texto:
                  "Avance promedio en los programas de la plataforma en los que esta matriculado.",
              },
              {
                icono: IconoDiana,
                peso: PESOS_IPC.consistencia,
                titulo: "Consistencia",
                texto:
                  "Regularidad de la practica. Satura a los cinco intentos para que acumular no infle el indice.",
              },
            ].map((factor) => (
              <div
                key={factor.titulo}
                className="rounded-lg border border-neutro-200 bg-neutro-50 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex size-9 items-center justify-center rounded-lg bg-white text-marca-600">
                    <factor.icono className="size-[18px]" />
                  </span>
                  <span className="font-display text-xl font-bold text-marca-900">
                    {Math.round(factor.peso * 100)}%
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-semibold text-marca-900">
                  {factor.titulo}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-neutro-600">
                  {factor.texto}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 tabla-scroll">
            <table className="w-full min-w-[420px] text-sm">
              <caption className="sr-only">Niveles del IPC</caption>
              <thead>
                <tr className="border-b border-neutro-200 text-left">
                  <th scope="col" className="pb-2 font-semibold text-marca-900">
                    Nivel
                  </th>
                  <th scope="col" className="pb-2 font-semibold text-marca-900">
                    Rango
                  </th>
                  <th scope="col" className="pb-2 font-semibold text-marca-900">
                    Lectura
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutro-100">
                {[
                  ["Inicial", "0 - 44", "Punto de partida identificado"],
                  ["En desarrollo", "45 - 64", "Avanza en la direccion correcta"],
                  ["Competitivo", "65 - 79", "Base solida, cierre brechas puntuales"],
                  ["Optimo", "80 - 100", "Alineado con el perfil del cargo"],
                ].map(([nivel, rango, lectura]) => (
                  <tr key={nivel}>
                    <td className="py-2.5 font-medium text-marca-800">{nivel}</td>
                    <td className="py-2.5 tabular-nums text-neutro-600">{rango}</td>
                    <td className="py-2.5 text-neutro-600">{lectura}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Tarjeta>

      {!usuario ? (
        <div className="mt-8">
          <Tarjeta className="flex flex-col items-center gap-5 p-8 text-center">
            <TitularSeccion
              titulo="Necesita una cuenta para su diagnostico"
              descripcion="El diagnostico guarda su resultado, calcula su IPC y construye su plan de estudio. Crear la cuenta es gratuito."
              className="justify-center text-center"
            />
            <div className="flex flex-col gap-3 sm:flex-row">
              <BotonEnlace href="/registro?redirigir=/ruta-al-cargo" tamano="lg">
                Crear cuenta gratuita
                <IconoFlechaDerecha className="size-[18px]" />
              </BotonEnlace>
              <BotonEnlace
                href="/ingresar?redirigir=/ruta-al-cargo"
                variante="secundario"
                tamano="lg"
              >
                Ya tengo cuenta
              </BotonEnlace>
            </div>
          </Tarjeta>
        </div>
      ) : null}
    </>
  );
}
