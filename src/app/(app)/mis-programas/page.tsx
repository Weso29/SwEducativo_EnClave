import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { requerirUsuario } from "@/lib/auth/session";
import { EncabezadoPagina } from "@/components/app/EncabezadoPagina";
import {
  BarraProgreso,
  BotonEnlace,
  EstadoVacio,
  Insignia,
  Tarjeta,
} from "@/components/ui";
import { ETIQUETA_TIPO } from "@/components/catalogo/TarjetaPrograma";
import {
  IconoFlechaDerecha,
  IconoLibro,
  IconoPremio,
} from "@/components/ui/Iconos";
import { formatoFecha } from "@/lib/utils";

export const metadata: Metadata = { title: "Mis programas" };
export const dynamic = "force-dynamic";

export default async function PaginaMisProgramas() {
  const usuario = await requerirUsuario();

  const matriculas = await db.matricula.findMany({
    where: { userId: usuario.id },
    include: {
      programa: {
        include: {
          experto: { select: { nombre: true } },
          curso: { select: { id: true } },
        },
      },
    },
    orderBy: [{ estado: "asc" }, { creadoEn: "desc" }],
  });

  const certificados = await db.certificado.findMany({
    where: { userId: usuario.id },
    select: { programaId: true, codigo: true },
  });
  const certificadoPorPrograma = new Map(
    certificados.map((c) => [c.programaId, c.codigo]),
  );

  const activas = matriculas.filter((m) => m.estado === "activa");
  const completadas = matriculas.filter((m) => m.estado === "completada");

  function tarjeta(m: (typeof matriculas)[number]) {
    const certificado = certificadoPorPrograma.get(m.programaId);

    return (
      <Tarjeta key={m.id} className="flex flex-col p-5">
        <div className="mb-2.5 flex flex-wrap items-center gap-2">
          <Insignia tono={m.estado === "completada" ? "exito" : "marca"}>
            {m.estado === "completada" ? "Completado" : "En curso"}
          </Insignia>
          <Insignia>{ETIQUETA_TIPO[m.programa.tipo] ?? m.programa.tipo}</Insignia>
        </div>

        <h2 className="font-display text-[17px] font-semibold leading-snug text-marca-900">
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
        </h2>

        <p className="mt-1 text-xs text-neutro-500">
          {m.programa.experto.nombre} - {m.programa.intensidad} horas
        </p>

        <BarraProgreso
          className="mt-4"
          valor={m.progresoPct}
          etiqueta="Progreso"
          tono={m.progresoPct === 100 ? "exito" : "marca"}
        />

        <p className="mt-3 text-xs text-neutro-500">
          Matriculado el {formatoFecha(m.creadoEn)}
          {m.completadoEn ? ` - finalizado el ${formatoFecha(m.completadoEn)}` : ""}
        </p>

        <div className="mt-auto flex flex-wrap gap-2 pt-4">
          {m.programa.curso ? (
            <BotonEnlace href={`/curso/${m.programa.slug}`} tamano="sm">
              {m.progresoPct === 0
                ? "Comenzar"
                : m.progresoPct === 100
                  ? "Repasar"
                  : "Continuar"}
              <IconoFlechaDerecha className="size-4" />
            </BotonEnlace>
          ) : (
            <BotonEnlace
              href={`/programas/${m.programa.slug}`}
              variante="secundario"
              tamano="sm"
            >
              Ver ficha
            </BotonEnlace>
          )}

          {certificado ? (
            <BotonEnlace
              href={`/certificados/${certificado}`}
              variante="secundario"
              tamano="sm"
            >
              <IconoPremio className="size-4" />
              Certificado
            </BotonEnlace>
          ) : null}
        </div>
      </Tarjeta>
    );
  }

  return (
    <>
      <EncabezadoPagina
        sobretitulo="Aprendizaje"
        titulo="Mis programas"
        descripcion="Su formacion en curso y finalizada, con el progreso consolidado de cada programa."
        accion={
          <BotonEnlace href="/programas" variante="secundario">
            Explorar catalogo
          </BotonEnlace>
        }
      />

      {matriculas.length === 0 ? (
        <EstadoVacio
          icono={<IconoLibro className="size-5" />}
          titulo="Aun no tiene programas"
          descripcion="Explore el catalogo y matriculese en su primer programa. Hay contenido gratuito disponible."
          accion={<BotonEnlace href="/programas">Explorar catalogo</BotonEnlace>}
        />
      ) : (
        <div className="space-y-10">
          {activas.length > 0 ? (
            <section>
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-neutro-400">
                En curso ({activas.length})
              </h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {activas.map(tarjeta)}
              </div>
            </section>
          ) : null}

          {completadas.length > 0 ? (
            <section>
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-neutro-400">
                Completados ({completadas.length})
              </h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {completadas.map(tarjeta)}
              </div>
            </section>
          ) : null}
        </div>
      )}
    </>
  );
}
