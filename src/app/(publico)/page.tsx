import Link from "next/link";
import { db } from "@/lib/db";
import { BotonEnlace, Insignia, TitularSeccion, Avatar } from "@/components/ui";
import {
  TarjetaPrograma,
  type ProgramaTarjeta,
} from "@/components/catalogo/TarjetaPrograma";
import { TarjetaPublicacion } from "@/components/observatorio/TarjetaPublicacion";
import {
  IconoBrujula,
  IconoChat,
  IconoChispa,
  IconoDiana,
  IconoDocumento,
  IconoEscudo,
  IconoFlechaDerecha,
  IconoLibro,
  IconoPremio,
  IconoCheckCirculo,
} from "@/components/ui/Iconos";
import { formatoFecha, parseJSON } from "@/lib/utils";

export const dynamic = "force-dynamic";

const MOTORES = [
  {
    icono: IconoLibro,
    nombre: "Formacion",
    descripcion:
      "Cursos, diplomados, masterclasses y rutas de formacion con seguimiento de progreso y certificacion verificable.",
    href: "/programas",
    cta: "Explorar programas",
  },
  {
    icono: IconoBrujula,
    nombre: "Ruta al Cargo 360",
    descripcion:
      "Diagnostico por competencias, plan de estudio priorizado, simulacros cronometrados e indice IPC de preparacion.",
    href: "/ruta-al-cargo",
    cta: "Conocer la ruta",
  },
  {
    icono: IconoDocumento,
    nombre: "Observatorio Juridico",
    descripcion:
      "Seguimiento de novedades normativas, jurisprudenciales y doctrinales, organizado por area y con busqueda.",
    href: "/observatorio",
    cta: "Ver novedades",
  },
  {
    icono: IconoChat,
    nombre: "Justic-IA",
    descripcion:
      "Asistente de estudio que responde sobre el material de sus programas citando siempre la fuente utilizada.",
    href: "/justic-ia",
    cta: "Ver como funciona",
  },
];

const BENEFICIOS = [
  {
    icono: IconoDiana,
    titulo: "Estudio dirigido por diagnostico",
    texto:
      "El plan no es generico: se construye desde sus brechas reales por competencia y se reajusta con cada simulacro.",
  },
  {
    icono: IconoEscudo,
    titulo: "Contenido con fuente verificable",
    texto:
      "Cada afirmacion del Observatorio y de Justic-IA indica de donde proviene. Sin fuentes no hay material de trabajo.",
  },
  {
    icono: IconoPremio,
    titulo: "Certificacion con verificacion publica",
    texto:
      "Los certificados llevan codigo unico y QR: cualquier tercero puede comprobar su autenticidad en linea.",
  },
  {
    icono: IconoChispa,
    titulo: "Acompanamiento con IA responsable",
    texto:
      "Justic-IA responde solo con el material de la plataforma y advierte siempre su caracter educativo.",
  },
];

const AREAS_ENCLAVE = [
  "Derecho Penal",
  "Derecho Disciplinario",
  "Derecho Administrativo",
  "Derecho de Familia",
  "Derecho Laboral",
  "Derecho Civil",
  "Derecho Fiscal",
];

export default async function PaginaInicio() {
  const [destacados, publicaciones, expertos, convocatoria, conteos] =
    await Promise.all([
      db.programa.findMany({
        where: { publicado: true, destacado: true },
        include: { experto: { select: { nombre: true } } },
        take: 3,
        orderBy: [{ orden: "asc" }, { creadoEn: "asc" }],
      }),
      db.publicacion.findMany({
        where: { publicada: true },
        orderBy: { publicadoEn: "desc" },
        take: 3,
      }),
      db.experto.findMany({ where: { activo: true }, take: 4 }),
      db.convocatoria.findFirst({
        where: { estado: "abierta" },
        include: {
          entidad: true,
          cargos: { select: { nombre: true, vacantes: true, slug: true } },
        },
      }),
      Promise.all([
        db.programa.count({ where: { publicado: true } }),
        db.publicacion.count({ where: { publicada: true } }),
        db.pregunta.count({ where: { activa: true } }),
      ]),
    ]);

  const [totalProgramas, totalPublicaciones, totalPreguntas] = conteos;

  return (
    <>
      {/* ------------------------------------------------------------ Hero */}
      <section className="trama-marca relative overflow-hidden">
        <div className="contenedor relative py-16 sm:py-20 lg:py-28">
          <div className="max-w-3xl">
            <Insignia tono="oscuro" className="mb-6">
              <span className="size-1.5 rounded-full bg-acento-300" />
              Plataforma LegalTech de formación profesional
            </Insignia>

            <h1 className="font-display text-[2rem] font-bold leading-[1.15] text-white sm:text-5xl lg:text-[3.4rem]">
              Formación jurídica y preparación profesional,{" "}
              <span className="text-acento-300">respaldadas por ENCLAVE</span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-marca-100 sm:text-lg">
              Estudie, prepárese para concursos, manténgase al día y use
              herramientas inteligentes de aprendizaje. Una experiencia
              integrada, con progreso visible, fuentes y certificación verificable.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <BotonEnlace href="/registro" variante="acento" tamano="lg">
                Crear cuenta gratuita
                <IconoFlechaDerecha className="size-[18px]" />
              </BotonEnlace>
              <BotonEnlace href="/programas" variante="contorno" tamano="lg">
                Explorar programas
              </BotonEnlace>
            </div>

            <dl className="mt-12 grid max-w-2xl grid-cols-2 gap-x-6 gap-y-6 border-t border-white/15 pt-8 sm:grid-cols-4">
              {[
                { valor: `${totalProgramas}`, etiqueta: "Programas activos" },
                { valor: `${totalPreguntas}`, etiqueta: "Preguntas de practica" },
                { valor: `${totalPublicaciones}`, etiqueta: "Analisis publicados" },
                // Las cuatro cifras se leen de la base de datos. Se evita
                // afirmar una trayectoria de ENCLAVE que no ha sido
                // verificada con ellos.
                { valor: "4", etiqueta: "Motores integrados" },
              ].map((dato) => (
                <div key={dato.etiqueta} className="flex flex-col-reverse">
                  <dt className="mt-1 text-xs font-medium uppercase tracking-wide text-marca-200">
                    {dato.etiqueta}
                  </dt>
                  <dd className="font-display text-3xl font-bold text-white tabular-nums">
                    {dato.valor}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- 4 motores */}
      <section className="border-b border-neutro-200 bg-white py-16 sm:py-20">
        <div className="contenedor">
          <TitularSeccion
            sobretitulo="Una plataforma, cuatro motores"
            titulo="Todo lo que un profesional del derecho necesita para avanzar"
            descripcion="Cada motor resuelve una necesidad distinta y comparte los mismos datos: lo que estudia alimenta su diagnostico, y lo que le falta orienta lo que estudia."
          />

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {MOTORES.map((motor) => (
              <Link
                key={motor.nombre}
                href={motor.href}
                className="superficie group flex flex-col p-6 transition-all duration-200 hover:border-marca-300 hover:shadow-[var(--shadow-elevada)]"
              >
                <span className="mb-4 inline-flex size-11 items-center justify-center rounded-lg bg-marca-50 text-marca-700 transition-colors group-hover:bg-marca-700 group-hover:text-white">
                  <motor.icono className="size-[22px]" />
                </span>
                <h3 className="font-display text-lg font-semibold text-marca-900">
                  {motor.nombre}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-neutro-600">
                  {motor.descripcion}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-marca-600">
                  {motor.cta}
                  <IconoFlechaDerecha className="size-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------- Programas destacados */}
      <section className="py-16 sm:py-20">
        <div className="contenedor">
          <TitularSeccion
            sobretitulo="Formacion"
            titulo="Programas destacados"
            descripcion="Seleccion vigente del catalogo academico."
            accion={
              <BotonEnlace href="/programas" variante="secundario">
                Ver catalogo completo
              </BotonEnlace>
            }
          />

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {destacados.map((programa) => (
              <TarjetaPrograma
                key={programa.slug}
                programa={programa as ProgramaTarjeta}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ----------------------------------------------- Áreas de conocimiento */}
      <section className="border-y border-neutro-200 bg-white py-12 sm:py-14">
        <div className="contenedor grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <TitularSeccion
            sobretitulo="Experiencia jurídica ENCLAVE"
            titulo="Una plataforma que crece desde la práctica profesional"
            descripcion="Estas áreas orientan el contexto editorial y la evolución del catálogo. La oferta disponible se identifica siempre de forma explícita."
          />
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {AREAS_ENCLAVE.map((area) => (
              <div key={area} className="flex min-h-16 items-center rounded-lg border border-neutro-200 bg-neutro-50 px-4 text-sm font-medium leading-snug text-marca-800">
                <span className="mr-3 size-1.5 shrink-0 rounded-full bg-acento-500" />
                {area}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------ Ruta al Cargo */}
      {convocatoria ? (
        <section className="trama-marca py-16 sm:py-20">
          <div className="contenedor">
            <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
              <div>
                <TitularSeccion
                  claro
                  sobretitulo="Ruta al Cargo 360"
                  titulo="De la convocatoria al cargo, con un plan que se ajusta a usted"
                  descripcion="Elija la entidad y el cargo, responda el diagnostico y reciba un plan priorizado por sus brechas reales. El indice IPC mide su preparacion y evoluciona con cada simulacro."
                />

                <ol className="mt-8 space-y-3">
                  {[
                    "Seleccione entidad, convocatoria y cargo",
                    "Responda el diagnostico por competencias",
                    "Reciba su IPC, fortalezas y brechas",
                    "Estudie el plan y practique con simulacros",
                  ].map((paso, i) => (
                    <li key={paso} className="flex items-start gap-3">
                      <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-acento-400 text-xs font-bold text-marca-950">
                        {i + 1}
                      </span>
                      <span className="text-[15px] text-marca-100">{paso}</span>
                    </li>
                  ))}
                </ol>

                <div className="mt-8">
                  <BotonEnlace href="/ruta-al-cargo" variante="acento" tamano="lg">
                    Iniciar mi diagnostico
                    <IconoFlechaDerecha className="size-[18px]" />
                  </BotonEnlace>
                </div>
              </div>

              <div className="superficie p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-2">
                  <Insignia tono="exito">Convocatoria abierta</Insignia>
                  <Insignia tono="neutro">Datos de demostracion</Insignia>
                </div>

                <h3 className="mt-4 font-display text-2xl font-semibold text-marca-900">
                  {convocatoria.nombre}
                </h3>
                <p className="mt-1 text-sm font-medium text-neutro-500">
                  {convocatoria.entidad.nombre}
                </p>

                <p className="mt-4 text-sm leading-relaxed text-neutro-600">
                  {convocatoria.descripcion}
                </p>

                <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-neutro-200 pt-5">
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-neutro-400">
                      Vacantes
                    </dt>
                    <dd className="mt-1 font-display text-2xl font-bold tabular-nums text-marca-900">
                      {convocatoria.vacantes}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-neutro-400">
                      Cierre de inscripciones
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-marca-900">
                      {formatoFecha(convocatoria.fechaCierre)}
                    </dd>
                  </div>
                </dl>

                {convocatoria.cargos.length > 0 ? (
                  <div className="mt-5 border-t border-neutro-200 pt-5">
                    <p className="text-xs uppercase tracking-wide text-neutro-400">
                      Cargos incluidos
                    </p>
                    <ul className="mt-2.5 space-y-2">
                      {convocatoria.cargos.map((cargo) => (
                        <li
                          key={cargo.slug}
                          className="flex items-center justify-between gap-3 text-sm"
                        >
                          <span className="font-medium text-marca-800">
                            {cargo.nombre}
                          </span>
                          <span className="shrink-0 tabular-nums text-neutro-500">
                            {cargo.vacantes} vacantes
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* -------------------------------------------------------- Observatorio */}
      <section className="py-16 sm:py-20">
        <div className="contenedor">
          <TitularSeccion
            sobretitulo="Observatorio Juridico"
            titulo="Novedades que cambian su practica"
            descripcion="Analisis breves sobre normativa, jurisprudencia y transformacion digital del ejercicio juridico."
            accion={
              <BotonEnlace href="/observatorio" variante="secundario">
                Ver todas
              </BotonEnlace>
            }
          />

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {publicaciones.map((pub) => (
              <TarjetaPublicacion key={pub.slug} publicacion={pub} />
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ Justic-IA */}
      <section className="border-y border-neutro-200 bg-white py-16 sm:py-20">
        <div className="contenedor grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <TitularSeccion
              sobretitulo="Justic-IA"
              titulo="Preguntele a su curso"
              descripcion="Un asistente que responde sobre el material de sus programas y del Observatorio, citando siempre de donde sale cada afirmacion. No sustituye el criterio profesional: lo acelera."
            />
            <ul className="mt-7 space-y-3">
              {[
                "Responde unicamente con el contenido de la plataforma",
                "Muestra las fuentes utilizadas en cada respuesta",
                "Sugiere preguntas para profundizar",
                "Advierte siempre su caracter educativo",
              ].map((punto) => (
                <li key={punto} className="flex items-start gap-2.5">
                  <IconoCheckCirculo className="mt-0.5 size-5 shrink-0 text-exito-500" />
                  <span className="text-[15px] text-neutro-700">{punto}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <BotonEnlace href="/justic-ia">Ver como funciona</BotonEnlace>
            </div>
          </div>

          {/* Muestra estatica de la conversacion: vende la experiencia real. */}
          <div className="superficie overflow-hidden">
            <div className="flex items-center gap-2.5 border-b border-neutro-200 bg-neutro-50 px-5 py-3">
              <span className="inline-flex size-7 items-center justify-center rounded-md bg-marca-700 text-white">
                <IconoChispa className="size-4" />
              </span>
              <span className="text-sm font-semibold text-marca-900">Justic-IA</span>
              <Insignia tono="neutro" className="ml-auto">
                Modo demostracion
              </Insignia>
            </div>

            <div className="space-y-4 p-5">
              <div className="flex justify-end">
                <p className="max-w-[80%] rounded-lg rounded-br-sm bg-marca-700 px-4 py-2.5 text-sm text-white">
                  Que es la debida diligencia algoritmica?
                </p>
              </div>

              <div className="max-w-[92%]">
                <p className="rounded-lg rounded-bl-sm bg-neutro-100 px-4 py-3 text-sm leading-relaxed text-neutro-700">
                  Es el conjunto de verificaciones que un despacho debe realizar
                  y documentar antes de incorporar una herramienta de IA. Cubre
                  seis bloques: proposito, datos, calidad de la salida,
                  trazabilidad, control humano y responsabilidad.
                </p>
                <div className="mt-2.5 rounded-md border border-neutro-200 bg-white px-3 py-2">
                  <p className="text-[10.5px] font-semibold uppercase tracking-wide text-neutro-400">
                    Fuentes
                  </p>
                  <p className="mt-1 text-xs text-neutro-600">
                    Curso: Fundamentos de IA aplicada al Derecho - Seccion 3
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ Expertos */}
      <section className="py-16 sm:py-20">
        <div className="contenedor">
          <TitularSeccion
            sobretitulo="Claustro"
            titulo="Quienes ensenan"
            descripcion="Profesionales en ejercicio que disenan y dictan los programas."
          />

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {expertos.map((experto) => (
              <article key={experto.slug} className="superficie p-5">
                <Avatar iniciales={experto.iniciales} tamano="lg" />
                <h3 className="mt-4 font-display text-base font-semibold text-marca-900">
                  {experto.nombre}
                </h3>
                <p className="mt-1 text-xs font-medium leading-relaxed text-acento-600">
                  {experto.titulo}
                </p>
                <p className="lineas-3 mt-3 text-sm leading-relaxed text-neutro-600">
                  {experto.bio}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {parseJSON<string[]>(experto.areas, [])
                    .slice(0, 2)
                    .map((area) => (
                      <Insignia key={area}>{area}</Insignia>
                    ))}
                </div>
              </article>
            ))}
          </div>

          <p className="mt-6 text-xs text-neutro-400">
            Perfiles académicos de demostración; la administración permite sustituirlos por el equipo definitivo.
          </p>
        </div>
      </section>

      {/* ---------------------------------------------------------- Beneficios */}
      <section className="border-t border-neutro-200 bg-white py-16 sm:py-20">
        <div className="contenedor">
          <TitularSeccion
            sobretitulo="Por que ENCLAVE"
            titulo="Experiencia jurídica convertida en progreso visible"
            descripcion="La plataforma extiende el lenguaje institucional de ENCLAVE a un producto educativo digital, medible y cercano."
          />

          <div className="mt-10 grid gap-8 sm:grid-cols-2">
            {BENEFICIOS.map((b) => (
              <div key={b.titulo} className="flex gap-4">
                <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg bg-acento-50 text-acento-600">
                  <b.icono className="size-[22px]" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-semibold text-marca-900">
                    {b.titulo}
                  </h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-neutro-600">
                    {b.texto}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------------- CTA */}
      <section className="bg-neutro-100 py-16 sm:py-20">
        <div className="contenedor">
          <div className="superficie flex flex-col items-center gap-6 px-6 py-12 text-center sm:px-12">
            <h2 className="max-w-2xl font-display text-2xl font-semibold sm:text-3xl">
              Empiece hoy con una cuenta gratuita
            </h2>
            <p className="max-w-xl text-[15px] leading-relaxed text-neutro-600">
              Acceda al Observatorio Juridico, realice su diagnostico de Ruta al
              Cargo y explore el catalogo completo. Sin costo y sin compromiso.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <BotonEnlace href="/registro" tamano="lg">
                Crear cuenta gratuita
                <IconoFlechaDerecha className="size-[18px]" />
              </BotonEnlace>
              <BotonEnlace href="/programas" variante="secundario" tamano="lg">
                Explorar programas
              </BotonEnlace>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
