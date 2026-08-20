import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { requerirUsuario } from "@/lib/auth/session";
import { obtenerLms } from "@/lib/lms";
import {
  Avatar,
  BarraProgreso,
  BotonEnlace,
  EstadoVacio,
  Insignia,
  Tarjeta,
  TarjetaCabecera,
} from "@/components/ui";
import { MedidorIPC, BarraCompetencia } from "@/components/concursos/MedidorIPC";
import {
  IconoBrujula,
  IconoChat,
  IconoChispa,
  IconoDiana,
  IconoDocumento,
  IconoFlechaDerecha,
  IconoLibro,
  IconoPremio,
  IconoReloj,
} from "@/components/ui/Iconos";
import { interpretacionIPC, type ResultadoCompetencia } from "@/lib/ipc";
import {
  formatoFechaCorta,
  formatoMinutos,
  parseJSON,
  tiempoRelativo,
} from "@/lib/utils";

export const metadata: Metadata = { title: "Panel" };
export const dynamic = "force-dynamic";

const ETIQUETA_ITEM: Record<string, string> = {
  leccion: "Leccion",
  video: "Video",
  lectura: "Lectura",
  actividad: "Actividad",
  cuestionario: "Cuestionario",
};

function saludo(): string {
  const hora = new Date().getHours();
  if (hora < 12) return "Buenos dias";
  if (hora < 19) return "Buenas tardes";
  return "Buenas noches";
}

export default async function PaginaPanel() {
  const usuario = await requerirUsuario();
  const lms = obtenerLms();

  const [matriculas, diagnostico, simulacros, certificados, publicaciones] =
    await Promise.all([
      db.matricula.findMany({
        where: { userId: usuario.id },
        include: {
          programa: {
            include: {
              experto: { select: { nombre: true } },
              curso: { select: { id: true } },
            },
          },
        },
        orderBy: { creadoEn: "desc" },
      }),
      db.intentoDiagnostico.findFirst({
        where: { userId: usuario.id },
        include: { cargo: { include: { convocatoria: { include: { entidad: true } } } } },
        orderBy: { creadoEn: "desc" },
      }),
      db.intentoSimulacro.findMany({
        where: { userId: usuario.id },
        orderBy: { creadoEn: "desc" },
        take: 3,
      }),
      db.certificado.findMany({
        where: { userId: usuario.id },
        orderBy: { emitidoEn: "desc" },
      }),
      db.publicacion.findMany({ where: { publicada: true }, orderBy: { publicadoEn: "desc" }, take: 4 }),
    ]);

  const activas = matriculas.filter((m) => m.estado === "activa");
  const enCurso = activas.find((m) => m.programa.curso) ?? activas[0] ?? null;

  // Proxima actividad: primer modulo pendiente del programa en curso.
  let proxima: {
    titulo: string;
    tipo: string;
    duracionMin: number;
    href: string;
    programa: string;
  } | null = null;

  if (enCurso?.programa.curso) {
    const curso = await lms.obtenerCursoPorPrograma(enCurso.programa.slug);
    if (curso) {
      const progreso = await lms.obtenerProgreso(usuario.id, curso.id);
      const items = curso.secciones.flatMap((s) => s.items);
      const siguiente =
        items.find((i) => i.slug === progreso.siguienteItemSlug) ?? null;
      if (siguiente) {
        proxima = {
          titulo: siguiente.titulo,
          tipo: siguiente.tipo,
          duracionMin: siguiente.duracionMin,
          href: `/curso/${enCurso.programa.slug}/${siguiente.slug}`,
          programa: enCurso.programa.titulo,
        };
      }
    }
  }

  const competencias = diagnostico
    ? parseJSON<ResultadoCompetencia[]>(diagnostico.porCompetencia, [])
    : [];

  const brechas = [...competencias].sort((a, b) => a.pct - b.pct).slice(0, 2);

  // Recomendaciones: programas del area de las brechas o simplemente no cursados.
  const idsMatriculados = matriculas.map((m) => m.programaId);
  const recomendados = await db.programa.findMany({
    where: { publicado: true, id: { notIn: idsMatriculados } },
    include: { experto: { select: { nombre: true } } },
    orderBy: [{ destacado: "desc" }, { orden: "asc" }],
    take: 3,
  });

  return (
    <>
      {/* ------------------------------------------------------- Bienvenida */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar
            iniciales={`${usuario.nombre.charAt(0)}${usuario.apellido.charAt(0)}`}
            tamano="lg"
          />
          <div>
            <p className="text-sm text-neutro-500">{saludo()},</p>
            <h1 className="font-display text-2xl font-bold sm:text-3xl">
              {usuario.nombre} {usuario.apellido.split(" ")[0]}
            </h1>
          </div>
        </div>

        <BotonEnlace href="/justic-ia" variante="secundario">
          <IconoChispa className="size-[18px]" />
          Preguntar a Justic-IA
        </BotonEnlace>
      </div>

      {/* La primera decisión del panel: responder “¿qué debería hacer ahora?”. */}
      {proxima ? (
        <section className="trama-marca mb-8 overflow-hidden rounded-xl border border-marca-800 shadow-[var(--shadow-elevada)]">
          <div className="grid gap-5 p-6 sm:p-7 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-acento-300">Su siguiente paso</p>
              <p className="mt-2 text-sm font-medium text-marca-200">{proxima.programa}</p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-white">{proxima.titulo}</h2>
              <div className="mt-3 flex flex-wrap gap-2"><Insignia tono="oscuro">{ETIQUETA_ITEM[proxima.tipo] ?? proxima.tipo}</Insignia><Insignia tono="oscuro"><IconoReloj className="size-3.5" />{formatoMinutos(proxima.duracionMin)}</Insignia></div>
            </div>
            <BotonEnlace href={proxima.href} variante="acento" tamano="lg">Continuar estudiando<IconoFlechaDerecha className="size-[18px]" /></BotonEnlace>
          </div>
        </section>
      ) : (
        <section className="mb-8 rounded-xl border border-marca-100 bg-marca-50 p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-acento-600">Su siguiente paso</p>
          <h2 className="mt-2 font-display text-xl font-semibold text-marca-900">Conozca su punto de partida</h2>
          <p className="mt-1 text-sm text-neutro-600">Realice el diagnóstico de Ruta al Cargo o explore el catálogo para comenzar.</p>
          <div className="mt-4 flex flex-wrap gap-2"><BotonEnlace href="/ruta-al-cargo">Iniciar diagnóstico</BotonEnlace><BotonEnlace href="/programas" variante="secundario">Ver programas</BotonEnlace></div>
        </section>
      )}

      {/* ------------------------------------------------------- Indicadores */}
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            icono: IconoLibro,
            etiqueta: "Programas activos",
            valor: String(activas.length),
            pie: `${matriculas.length} en total`,
          },
          {
            icono: IconoDiana,
            etiqueta: "IPC actual",
            valor: diagnostico ? String(diagnostico.ipc) : "--",
            pie: diagnostico ? "Ruta al Cargo" : "Sin diagnostico",
          },
          {
            icono: IconoBrujula,
            etiqueta: "Simulacros",
            valor: String(simulacros.length),
            pie: simulacros[0]
              ? `Ultimo: ${simulacros[0].puntaje}/100`
              : "Aun sin intentos",
          },
          {
            icono: IconoPremio,
            etiqueta: "Certificados",
            valor: String(certificados.length),
            pie: certificados.length > 0 ? "Verificables" : "Complete un programa",
          },
        ].map((kpi) => (
          <Tarjeta key={kpi.etiqueta} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wide text-neutro-400">
                  {kpi.etiqueta}
                </p>
                <p className="mt-1.5 font-display text-3xl font-bold tabular-nums text-marca-900">
                  {kpi.valor}
                </p>
                <p className="mt-1 truncate text-xs text-neutro-500">{kpi.pie}</p>
              </div>
              <span className="hidden size-9 shrink-0 items-center justify-center rounded-lg bg-marca-50 text-marca-600 sm:inline-flex">
                <kpi.icono className="size-[18px]" />
              </span>
            </div>
          </Tarjeta>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* ------------------------------------------------ Columna principal */}
        <div className="space-y-6 lg:col-span-2">
          {/* Programas activos */}
          <Tarjeta>
            <TarjetaCabecera
              titulo="Mis programas"
              descripcion="Formacion en curso y finalizada"
              accion={
                <Link
                  href="/mis-programas"
                  className="text-sm font-medium text-marca-600 hover:text-marca-800"
                >
                  Ver todos
                </Link>
              }
            />
            {matriculas.length === 0 ? (
              <div className="p-5">
                <EstadoVacio
                  icono={<IconoLibro className="size-5" />}
                  titulo="Aun no tiene programas"
                  descripcion="Explore el catalogo y matriculese en su primer programa."
                  accion={
                    <BotonEnlace href="/programas">Explorar catalogo</BotonEnlace>
                  }
                />
              </div>
            ) : (
              <ul className="divide-y divide-neutro-100">
                {matriculas.slice(0, 4).map((m) => (
                  <li key={m.id} className="p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="mb-1.5 flex flex-wrap items-center gap-2">
                          {m.estado === "completada" ? (
                            <Insignia tono="exito">Completado</Insignia>
                          ) : (
                            <Insignia tono="marca">En curso</Insignia>
                          )}
                          <span className="text-xs text-neutro-500">
                            {m.programa.experto.nombre}
                          </span>
                        </div>
                        <h3 className="font-medium leading-snug text-marca-900">
                          <Link
                            href={
                              m.programa.curso
                                ? `/curso/${m.programa.slug}`
                                : `/programas/${m.programa.slug}`
                            }
                            className="hover:text-marca-600"
                          >
                            {m.programa.titulo}
                          </Link>
                        </h3>
                      </div>

                      {m.programa.curso ? (
                        <BotonEnlace
                          href={`/curso/${m.programa.slug}`}
                          variante="secundario"
                          tamano="sm"
                        >
                          {m.progresoPct === 0 ? "Comenzar" : "Continuar"}
                        </BotonEnlace>
                      ) : null}
                    </div>

                    <BarraProgreso
                      className="mt-3.5"
                      valor={m.progresoPct}
                      tono={m.progresoPct === 100 ? "exito" : "marca"}
                      etiqueta="Progreso"
                    />
                  </li>
                ))}
              </ul>
            )}
          </Tarjeta>

          {/* Recomendaciones */}
          {recomendados.length > 0 ? (
            <Tarjeta>
              <TarjetaCabecera
                titulo="Recomendado para usted"
                descripcion={
                  brechas.length > 0
                    ? `Priorizado por sus brechas en ${brechas.map((b) => b.nombre.toLowerCase()).join(" y ")}`
                    : "Seleccion del catalogo academico"
                }
              />
              <ul className="divide-y divide-neutro-100">
                {recomendados.map((p) => (
                  <li key={p.id}>
                    <Link
                      href={`/programas/${p.slug}`}
                      className="flex items-start justify-between gap-4 p-5 transition-colors hover:bg-neutro-50"
                    >
                      <div className="min-w-0">
                        <div className="mb-1.5 flex flex-wrap gap-1.5">
                          <Insignia tono="marca">{p.area}</Insignia>
                          <Insignia>{p.nivel}</Insignia>
                        </div>
                        <p className="font-medium leading-snug text-marca-900">
                          {p.titulo}
                        </p>
                        <p className="mt-1 text-xs text-neutro-500">
                          {p.experto.nombre} - {p.intensidad} horas
                        </p>
                      </div>
                      <IconoFlechaDerecha className="mt-1 size-4 shrink-0 text-neutro-400" />
                    </Link>
                  </li>
                ))}
              </ul>
            </Tarjeta>
          ) : null}
        </div>

        {/* ---------------------------------------------------- Barra lateral */}
        <div className="space-y-6">
          {/* Ruta al Cargo / IPC */}
          <Tarjeta>
            <TarjetaCabecera titulo="Ruta al Cargo 360" />
            <div className="p-5">
              {diagnostico ? (
                <>
                  <div className="flex flex-col items-center text-center">
                    <MedidorIPC valor={diagnostico.ipc} tamano={148} />
                    <p className="mt-3 text-sm font-medium text-marca-900">
                      {diagnostico.cargo.nombre}
                    </p>
                    <p className="text-xs text-neutro-500">
                      {diagnostico.cargo.convocatoria.entidad.nombre}
                    </p>
                  </div>

                  <p className="mt-4 rounded-md bg-neutro-50 p-3 text-xs leading-relaxed text-neutro-600">
                    {interpretacionIPC(diagnostico.ipc)}
                  </p>

                  {brechas.length > 0 ? (
                    <div className="mt-5 space-y-3.5 border-t border-neutro-200 pt-5">
                      <p className="text-xs font-semibold uppercase tracking-wide text-neutro-400">
                        Sus principales brechas
                      </p>
                      {brechas.map((c) => (
                        <BarraCompetencia
                          key={c.clave}
                          nombre={c.nombre}
                          pct={c.pct}
                        />
                      ))}
                    </div>
                  ) : null}

                  <div className="mt-5 space-y-2">
                    <BotonEnlace href="/ruta-al-cargo" className="w-full">
                      Ver mi ruta completa
                    </BotonEnlace>
                    <BotonEnlace
                      href="/simulacro"
                      variante="secundario"
                      className="w-full"
                    >
                      Realizar simulacro
                    </BotonEnlace>
                  </div>
                </>
              ) : (
                <EstadoVacio
                  className="border-0 py-6"
                  icono={<IconoBrujula className="size-5" />}
                  titulo="Sin diagnostico aun"
                  descripcion="Responda el diagnostico para conocer su IPC y recibir un plan priorizado."
                  accion={
                    <BotonEnlace href="/ruta-al-cargo">
                      Iniciar diagnostico
                    </BotonEnlace>
                  }
                />
              )}
            </div>
          </Tarjeta>

          {/* Certificados */}
          <Tarjeta>
            <TarjetaCabecera
              titulo="Certificados"
              accion={
                certificados.length > 0 ? (
                  <Link
                    href="/certificados"
                    className="text-sm font-medium text-marca-600 hover:text-marca-800"
                  >
                    Ver todos
                  </Link>
                ) : undefined
              }
            />
            {certificados.length === 0 ? (
              <p className="p-5 text-sm text-neutro-500">
                Complete un programa para obtener su primer certificado
                verificable.
              </p>
            ) : (
              <ul className="divide-y divide-neutro-100">
                {certificados.slice(0, 2).map((c) => (
                  <li key={c.id}>
                    <Link
                      href={`/certificados/${c.codigo}`}
                      className="flex items-start gap-3 p-5 transition-colors hover:bg-neutro-50"
                    >
                      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-acento-50 text-acento-600">
                        <IconoPremio className="size-[18px]" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium leading-snug text-marca-900">
                          {c.nombrePrograma}
                        </p>
                        <p className="mt-1 font-mono text-[11px] text-neutro-500">
                          {c.codigo}
                        </p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Tarjeta>

          {/* Observatorio */}
          <Tarjeta>
            <TarjetaCabecera
              titulo="Observatorio"
              accion={
                <Link
                  href="/observatorio"
                  className="text-sm font-medium text-marca-600 hover:text-marca-800"
                >
                  Ver todo
                </Link>
              }
            />
            <ul className="divide-y divide-neutro-100">
              {publicaciones.map((p) => (
                <li key={p.id}>
                  <Link
                    href={`/observatorio/${p.slug}`}
                    className="block p-4 transition-colors hover:bg-neutro-50"
                  >
                    <div className="mb-1.5 flex items-center gap-2">
                      <Insignia tono="neutro">{p.categoria}</Insignia>
                      <span className="text-[11px] text-neutro-400">
                        {tiempoRelativo(p.publicadoEn)}
                      </span>
                    </div>
                    <p className="lineas-2 text-sm font-medium leading-snug text-marca-800">
                      {p.titulo}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </Tarjeta>

          {/* Justic-IA */}
          <Link
            href="/justic-ia"
            className="trama-marca group block rounded-lg p-5 transition-opacity hover:opacity-95"
          >
            <span className="inline-flex size-10 items-center justify-center rounded-lg bg-white/10 text-acento-300">
              <IconoChat className="size-5" />
            </span>
            <h3 className="mt-3.5 font-display text-lg font-semibold text-white">
              Justic-IA
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-marca-200">
              Preguntele a su curso. Respuestas con las fuentes del material que
              esta estudiando.
            </p>
            <span className="mt-3.5 inline-flex items-center gap-1.5 text-sm font-medium text-acento-300">
              Abrir asistente
              <IconoFlechaDerecha className="size-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        </div>
      </div>
    </>
  );
}
