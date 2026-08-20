import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { obtenerUsuario } from "@/lib/auth/session";
import { EncabezadoPagina } from "@/components/app/EncabezadoPagina";
import { Aviso, Insignia, Tarjeta } from "@/components/ui";
import { BotonGuardar } from "@/components/observatorio/BotonGuardar";
import { formatoFecha, parseJSON } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pub = await db.publicacion.findUnique({ where: { slug } });
  if (!pub || !pub.publicada) return { title: "Publicacion no encontrada" };
  return { title: pub.titulo, description: pub.resumen };
}

export default async function PaginaPublicacion({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const publicacion = await db.publicacion.findUnique({ where: { slug } });
  if (!publicacion || !publicacion.publicada) notFound();

  const usuario = await obtenerUsuario();

  const guardada = usuario
    ? await db.publicacionGuardada.findUnique({
        where: {
          userId_publicacionId: {
            userId: usuario.id,
            publicacionId: publicacion.id,
          },
        },
      })
    : null;

  const etiquetas = parseJSON<string[]>(publicacion.etiquetas, []);

  const relacionadas = await db.publicacion.findMany({
    where: { categoria: publicacion.categoria, publicada: true, NOT: { id: publicacion.id } },
    orderBy: { publicadoEn: "desc" },
    take: 3,
  });

  return (
    <>
      <EncabezadoPagina
        volver={{ href: "/observatorio", etiqueta: "Volver al Observatorio" }}
        titulo={publicacion.titulo}
      />

      <div className="grid gap-10 lg:grid-cols-[1fr_280px] lg:gap-12">
        <article className="min-w-0">
          <div className="mb-6 flex flex-wrap items-center gap-3 border-b border-neutro-200 pb-6">
            <Insignia tono="marca">{publicacion.categoria}</Insignia>
            <time
              dateTime={publicacion.publicadoEn.toISOString()}
              className="text-sm text-neutro-500"
            >
              {formatoFecha(publicacion.publicadoEn)}
            </time>
            {usuario ? (
              <BotonGuardar
                publicacionId={publicacion.id}
                guardadaInicial={Boolean(guardada)}
                className="ml-auto"
              />
            ) : null}
          </div>

          <p className="mb-8 border-l-[3px] border-acento-300 pl-4 text-lg leading-relaxed text-neutro-700">
            {publicacion.resumen}
          </p>

          <div
            className="prosa"
            dangerouslySetInnerHTML={{ __html: publicacion.cuerpo }}
          />

          {etiquetas.length > 0 ? (
            <div className="mt-10 border-t border-neutro-200 pt-6">
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-neutro-400">
                Etiquetas
              </p>
              <div className="flex flex-wrap gap-2">
                {etiquetas.map((et) => (
                  <Link
                    key={et}
                    href={`/observatorio?etiqueta=${encodeURIComponent(et)}`}
                    className="rounded-md border border-neutro-200 bg-neutro-50 px-2.5 py-1 text-xs font-medium text-neutro-600 transition-colors hover:border-neutro-300 hover:text-marca-700"
                  >
                    {et}
                  </Link>
                ))}
              </div>
            </div>
          ) : null}

          {publicacion.esDemo ? (
            <Aviso tono="alerta" titulo="Contenido de demostracion" className="mt-8">
              Este analisis fue redactado para el prototipo de ENCLAVE Formacion.
              Se apoya en normas colombianas vigentes de referencia publica, pero
              no reproduce ni atribuye providencias concretas. Verifique siempre
              en la fuente oficial antes de aplicarlo a un caso.
            </Aviso>
          ) : null}
        </article>

        <aside className="space-y-6">
          <Tarjeta className="p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-neutro-400">
              Ficha
            </p>
            <dl className="mt-4 space-y-3.5 text-sm">
              <div>
                <dt className="text-xs text-neutro-500">Categoria</dt>
                <dd className="mt-0.5 font-medium text-marca-800">
                  {publicacion.categoria}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-neutro-500">Fecha de publicacion</dt>
                <dd className="mt-0.5 font-medium text-marca-800">
                  {formatoFecha(publicacion.publicadoEn)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-neutro-500">Fuente</dt>
                <dd className="mt-0.5 font-medium leading-snug text-marca-800">
                  {publicacion.urlFuente ? (
                    <a href={publicacion.urlFuente} target="_blank" rel="noreferrer" className="underline decoration-neutro-300 underline-offset-2 hover:text-marca-600">
                      {publicacion.fuente}
                    </a>
                  ) : publicacion.fuente}
                </dd>
              </div>
            </dl>
          </Tarjeta>

          {relacionadas.length > 0 ? (
            <Tarjeta className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-neutro-400">
                Tambien en {publicacion.categoria}
              </p>
              <ul className="mt-4 space-y-4">
                {relacionadas.map((r) => (
                  <li key={r.slug}>
                    <Link
                      href={`/observatorio/${r.slug}`}
                      className="group block"
                    >
                      <p className="text-sm font-medium leading-snug text-marca-800 group-hover:text-marca-600">
                        {r.titulo}
                      </p>
                      <p className="mt-1 text-xs text-neutro-500">
                        {formatoFecha(r.publicadoEn)}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            </Tarjeta>
          ) : null}
        </aside>
      </div>
    </>
  );
}
