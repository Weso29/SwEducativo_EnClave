import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { obtenerUsuario } from "@/lib/auth/session";
import {
  Avatar,
  BotonEnlace,
  Insignia,
  Tarjeta,
  BarraProgreso,
} from "@/components/ui";
import { ETIQUETA_TIPO } from "@/components/catalogo/TarjetaPrograma";
import {
  IconoCheck,
  IconoCheckCirculo,
  IconoFlechaDerecha,
  IconoLibro,
  IconoPremio,
  IconoReloj,
  IconoEscudo,
} from "@/components/ui/Iconos";
import { formatoCOP, parseJSON } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Temario = { titulo: string; lecciones: string[] }[];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const programa = await db.programa.findUnique({ where: { slug } });
  if (!programa) return { title: "Programa no encontrado" };
  return { title: programa.titulo, description: programa.resumen };
}

export default async function PaginaPrograma({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const programa = await db.programa.findUnique({
    where: { slug },
    include: { experto: true, curso: { select: { id: true } } },
  });

  if (!programa || !programa.publicado) notFound();

  const usuario = await obtenerUsuario();

  const matricula = usuario
    ? await db.matricula.findUnique({
        where: { userId_programaId: { userId: usuario.id, programaId: programa.id } },
      })
    : null;

  const temario = parseJSON<Temario>(programa.temario, []);
  const resultados = parseJSON<string[]>(programa.resultados, []);
  const requisitos = parseJSON<string[]>(programa.requisitos, []);
  const dirigidoA = parseJSON<string[]>(programa.dirigidoA, []);
  const areasExperto = parseJSON<string[]>(programa.experto.areas, []);

  const totalLecciones = temario.reduce((s, m) => s + m.lecciones.length, 0);

  const relacionados = await db.programa.findMany({
    where: { publicado: true, area: programa.area, NOT: { id: programa.id } },
    include: { experto: { select: { nombre: true } } },
    take: 3,
  });

  return (
    <>
      {/* ------------------------------------------------------- Cabecera */}
      <section className="trama-marca">
        <div className="contenedor py-10 sm:py-14">
          <nav aria-label="Ruta de navegacion" className="mb-6 text-sm">
            <ol className="flex flex-wrap items-center gap-2 text-marca-200">
              <li>
                <Link href="/" className="hover:text-white">
                  Inicio
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/programas" className="hover:text-white">
                  Programas
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-white" aria-current="page">
                {ETIQUETA_TIPO[programa.tipo] ?? programa.tipo}
              </li>
            </ol>
          </nav>

          <div className="grid gap-10 lg:grid-cols-[1fr_360px] lg:items-start">
            <div>
              <div className="mb-4 flex flex-wrap gap-2">
                <Insignia tono="oscuro">
                  {ETIQUETA_TIPO[programa.tipo] ?? programa.tipo}
                </Insignia>
                <Insignia tono="oscuro">{programa.area}</Insignia>
                <Insignia tono="oscuro">{programa.nivel}</Insignia>
              </div>

              <h1 className="font-display text-3xl font-bold leading-tight text-white sm:text-4xl">
                {programa.titulo}
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-marca-100">
                {programa.resumen}
              </p>

              <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-white/15 pt-6 sm:grid-cols-4">
                {[
                  { etiqueta: "Intensidad", valor: `${programa.intensidad} h` },
                  { etiqueta: "Duracion", valor: `${programa.duracionSemanas} semanas` },
                  { etiqueta: "Modalidad", valor: programa.modalidad },
                  { etiqueta: "Nivel", valor: programa.nivel },
                ].map((d) => (
                  <div key={d.etiqueta} className="flex flex-col-reverse">
                    <dt className="mt-1 text-xs uppercase tracking-wide text-marca-300">
                      {d.etiqueta}
                    </dt>
                    <dd className="text-[15px] font-semibold text-white">
                      {d.valor}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* ---------------------------------------- Tarjeta de compra */}
            <Tarjeta className="p-6 lg:sticky lg:top-24">
              {matricula ? (
                <>
                  <Insignia tono="exito" className="mb-4">
                    <IconoCheck className="size-3.5" />
                    Ya esta matriculado
                  </Insignia>

                  <BarraProgreso
                    valor={matricula.progresoPct}
                    etiqueta="Su progreso"
                    tono={matricula.progresoPct === 100 ? "exito" : "marca"}
                  />

                  <div className="mt-5 space-y-2">
                    {programa.curso ? (
                      <BotonEnlace
                        href={`/curso/${programa.slug}`}
                        className="w-full"
                        tamano="lg"
                      >
                        {matricula.progresoPct > 0 ? "Continuar curso" : "Comenzar curso"}
                        <IconoFlechaDerecha className="size-[18px]" />
                      </BotonEnlace>
                    ) : (
                      <BotonEnlace href="/panel" className="w-full" tamano="lg">
                        Ir a mi panel
                      </BotonEnlace>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <p className="text-xs uppercase tracking-wide text-neutro-400">
                    Inversion
                  </p>
                  <p className="mt-1 font-display text-3xl font-bold text-marca-900">
                    {programa.gratuito ? "Gratuito" : formatoCOP(programa.precioCOP)}
                  </p>
                  {!programa.gratuito ? (
                    <p className="mt-1 text-xs text-neutro-500">
                      Pago unico. Acceso durante 12 meses.
                    </p>
                  ) : (
                    <p className="mt-1 text-xs text-exito-600">
                      Inscripcion abierta sin costo.
                    </p>
                  )}

                  <BotonEnlace
                    href={
                      usuario
                        ? `/checkout/${programa.slug}`
                        : `/ingresar?redirigir=/checkout/${programa.slug}`
                    }
                    className="mt-5 w-full"
                    tamano="lg"
                    variante="acento"
                  >
                    {programa.gratuito ? "Inscribirme gratis" : "Matricularme"}
                    <IconoFlechaDerecha className="size-[18px]" />
                  </BotonEnlace>

                  {!usuario ? (
                    <p className="mt-3 text-center text-xs text-neutro-500">
                      Necesita una cuenta.{" "}
                      <Link
                        href={`/registro?redirigir=/checkout/${programa.slug}`}
                        className="font-medium text-marca-600 underline underline-offset-2"
                      >
                        Crear cuenta
                      </Link>
                    </p>
                  ) : null}
                </>
              )}

              <ul className="mt-6 space-y-2.5 border-t border-neutro-200 pt-5">
                {[
                  {
                    icono: IconoLibro,
                    texto: `${temario.length} modulos - ${totalLecciones} lecciones`,
                  },
                  { icono: IconoReloj, texto: `${programa.intensidad} horas de contenido` },
                  {
                    icono: IconoPremio,
                    texto: `Certificado de ${programa.certificaHoras} horas`,
                  },
                  { icono: IconoEscudo, texto: "Experiencia respaldada por ENCLAVE" },
                ].map((item) => (
                  <li
                    key={item.texto}
                    className="flex items-center gap-2.5 text-sm text-neutro-600"
                  >
                    <item.icono className="size-[18px] shrink-0 text-marca-500" />
                    {item.texto}
                  </li>
                ))}
              </ul>
            </Tarjeta>
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------- Cuerpo */}
      <section className="contenedor py-12 sm:py-16">
        <div className="grid gap-12 lg:grid-cols-[1fr_320px] lg:gap-16">
          <div className="min-w-0 space-y-12">
            <div>
              <h2 className="font-display text-2xl font-semibold">
                Sobre el programa
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-neutro-700">
                {programa.descripcion}
              </p>
            </div>

            {resultados.length > 0 ? (
              <div>
                <h2 className="font-display text-2xl font-semibold">
                  Resultados esperados
                </h2>
                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {resultados.map((r) => (
                    <li
                      key={r}
                      className="flex items-start gap-2.5 rounded-lg border border-neutro-200 bg-white p-4"
                    >
                      <IconoCheckCirculo className="mt-0.5 size-5 shrink-0 text-exito-500" />
                      <span className="text-sm leading-relaxed text-neutro-700">
                        {r}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {temario.length > 0 ? (
              <div>
                <h2 className="font-display text-2xl font-semibold">Temario</h2>
                <p className="mt-1.5 text-sm text-neutro-500">
                  {temario.length} modulos - {totalLecciones} lecciones
                </p>

                <ol className="mt-5 space-y-3">
                  {temario.map((modulo, i) => (
                    <li key={modulo.titulo} className="superficie overflow-hidden">
                      <div className="flex items-start gap-3 border-b border-neutro-200 bg-neutro-50 px-5 py-3.5">
                        <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-marca-700 text-xs font-bold text-white">
                          {i + 1}
                        </span>
                        <h3 className="text-[15px] font-semibold text-marca-900">
                          {modulo.titulo}
                        </h3>
                      </div>
                      <ul className="divide-y divide-neutro-100">
                        {modulo.lecciones.map((leccion) => (
                          <li
                            key={leccion}
                            className="flex items-center gap-2.5 px-5 py-3 text-sm text-neutro-600"
                          >
                            <IconoLibro className="size-4 shrink-0 text-neutro-400" />
                            {leccion}
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}

            <div className="grid gap-8 sm:grid-cols-2">
              {requisitos.length > 0 ? (
                <div>
                  <h2 className="font-display text-xl font-semibold">Requisitos</h2>
                  <ul className="mt-4 space-y-2.5">
                    {requisitos.map((r) => (
                      <li key={r} className="flex items-start gap-2.5 text-sm text-neutro-700">
                        <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-acento-400" />
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {dirigidoA.length > 0 ? (
                <div>
                  <h2 className="font-display text-xl font-semibold">Dirigido a</h2>
                  <ul className="mt-4 space-y-2.5">
                    {dirigidoA.map((d) => (
                      <li key={d} className="flex items-start gap-2.5 text-sm text-neutro-700">
                        <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-marca-400" />
                        {d}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </div>

          {/* ----------------------------------------------- Barra lateral */}
          <aside className="space-y-6">
            <Tarjeta className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-neutro-400">
                Docente responsable
              </p>
              <div className="mt-4 flex items-start gap-3">
                <Avatar iniciales={programa.experto.iniciales} tamano="lg" />
                <div className="min-w-0">
                  <p className="font-display text-base font-semibold text-marca-900">
                    {programa.experto.nombre}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-acento-600">
                    {programa.experto.titulo}
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-neutro-600">
                {programa.experto.bio}
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {areasExperto.map((a) => (
                  <Insignia key={a}>{a}</Insignia>
                ))}
              </div>
              <p className="mt-4 border-t border-neutro-200 pt-3 text-[11px] text-neutro-400">
                Perfil de demostracion.
              </p>
            </Tarjeta>

            {relacionados.length > 0 ? (
              <Tarjeta className="p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-neutro-400">
                  Tambien en {programa.area}
                </p>
                <ul className="mt-4 space-y-4">
                  {relacionados.map((r) => (
                    <li key={r.slug}>
                      <Link href={`/programas/${r.slug}`} className="group block">
                        <p className="text-sm font-medium leading-snug text-marca-800 group-hover:text-marca-600">
                          {r.titulo}
                        </p>
                        <p className="mt-1 text-xs text-neutro-500">
                          {ETIQUETA_TIPO[r.tipo] ?? r.tipo} - {r.intensidad} h -{" "}
                          {r.gratuito ? "Gratuito" : formatoCOP(r.precioCOP)}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </Tarjeta>
            ) : null}
          </aside>
        </div>
      </section>
    </>
  );
}
