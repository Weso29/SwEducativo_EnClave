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
} from "@/components/ui";
import { IconoFlechaDerecha, IconoPremio } from "@/components/ui/Iconos";
import { formatoFecha } from "@/lib/utils";

export const metadata: Metadata = { title: "Certificados" };
export const dynamic = "force-dynamic";

export default async function PaginaCertificados() {
  const usuario = await requerirUsuario();

  const certificados = await db.certificado.findMany({
    where: { userId: usuario.id },
    include: { programa: { select: { slug: true, area: true, modalidad: true } } },
    orderBy: { emitidoEn: "desc" },
  });

  const enProgreso = await db.matricula.findMany({
    where: { userId: usuario.id, estado: "activa" },
    include: { programa: { select: { titulo: true, slug: true } } },
    orderBy: { progresoPct: "desc" },
    take: 3,
  });

  return (
    <>
      <EncabezadoPagina
        sobretitulo="Mi cuenta"
        titulo="Certificados"
        descripcion="Cada certificado lleva un codigo unico y un QR que permiten a cualquier tercero comprobar su autenticidad."
      />

      {certificados.length === 0 ? (
        <EstadoVacio
          icono={<IconoPremio className="size-5" />}
          titulo="Aun no tiene certificados"
          descripcion="Complete el 100% de un programa para que su certificado se emita automaticamente."
          accion={<BotonEnlace href="/mis-programas">Ver mis programas</BotonEnlace>}
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          {certificados.map((c) => (
            <Tarjeta key={c.id} className="flex flex-col overflow-hidden">
              <div className="trama-marca px-5 py-4">
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex size-10 items-center justify-center rounded-lg bg-white/10 text-acento-300">
                    <IconoPremio className="size-5" />
                  </span>
                  <Insignia tono="oscuro">{c.horas} horas</Insignia>
                </div>
                <h2 className="mt-3.5 font-display text-lg font-semibold leading-snug text-white">
                  {c.nombrePrograma}
                </h2>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <dl className="space-y-2.5 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="text-neutro-500">Participante</dt>
                    <dd className="text-right font-medium text-marca-900">
                      {c.nombreParticipante}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-neutro-500">Emitido</dt>
                    <dd className="text-right font-medium text-marca-900">
                      {formatoFecha(c.emitidoEn)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-neutro-500">Codigo</dt>
                    <dd className="text-right font-mono text-xs font-semibold text-marca-900">
                      {c.codigo}
                    </dd>
                  </div>
                </dl>

                <div className="mt-5 flex flex-wrap gap-2 border-t border-neutro-200 pt-4">
                  <BotonEnlace href={`/certificados/${c.codigo}`}>
                    Ver certificado
                    <IconoFlechaDerecha className="size-[18px]" />
                  </BotonEnlace>
                  <BotonEnlace
                    href={`/verificar/${c.codigo}`}
                    variante="secundario"
                  >
                    Verificar
                  </BotonEnlace>
                </div>
              </div>
            </Tarjeta>
          ))}
        </div>
      )}

      {enProgreso.length > 0 ? (
        <Tarjeta className="mt-8 p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutro-400">
            Proximos certificados
          </p>
          <ul className="mt-4 space-y-3">
            {enProgreso.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-4">
                <Link
                  href={`/curso/${m.programa.slug}`}
                  className="min-w-0 text-sm font-medium text-marca-800 hover:text-marca-600"
                >
                  {m.programa.titulo}
                </Link>
                <span className="shrink-0 text-sm tabular-nums text-neutro-500">
                  {m.progresoPct}%
                </span>
              </li>
            ))}
          </ul>
        </Tarjeta>
      ) : null}
    </>
  );
}
