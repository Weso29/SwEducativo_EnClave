import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EncabezadoPagina } from "@/components/app/EncabezadoPagina";
import { BotonEnlace, Tarjeta } from "@/components/ui";
import { IconoCheckCirculo, IconoFlechaDerecha } from "@/components/ui/Iconos";
import { requerirUsuario } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { formatoCOP } from "@/lib/utils";

export const metadata: Metadata = { title: "Matricula confirmada" };
export const dynamic = "force-dynamic";

export default async function PaginaConfirmacionCompra({
  params,
}: {
  params: Promise<{ referencia: string }>;
}) {
  const usuario = await requerirUsuario();
  const { referencia } = await params;
  const orden = await db.orden.findUnique({
    where: { referencia },
    include: { programa: { include: { curso: { select: { id: true } } } } },
  });

  // Una referencia no revela compras de otros usuarios y una orden no pagada
  // nunca se presenta como confirmada.
  if (!orden || orden.userId !== usuario.id || orden.estado !== "pagada") {
    notFound();
  }

  const destino = orden.programa.curso
    ? `/curso/${orden.programa.slug}`
    : `/programas/${orden.programa.slug}`;

  return (
    <>
      <EncabezadoPagina
        volver={{ href: "/panel", etiqueta: "Volver a mi panel" }}
        sobretitulo="Matricula"
        titulo="Compra completada"
      />

      <div className="mx-auto max-w-xl">
        <Tarjeta className="p-6 text-center sm:p-8">
          <span className="mx-auto inline-flex size-14 items-center justify-center rounded-full bg-exito-50 text-exito-600">
            <IconoCheckCirculo className="size-7" />
          </span>
          <h1 className="mt-5 font-display text-2xl font-semibold text-marca-900">
            Matricula confirmada
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-neutro-600">
            {orden.montoCOP === 0
              ? "Su inscripcion gratuita esta activa."
              : "Pago aprobado en modo demostracion. No se realizo ningun cargo real."}
          </p>

          <dl className="mt-6 space-y-3 rounded-lg border border-neutro-200 bg-neutro-50 p-4 text-left text-sm sm:p-5">
            <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-4">
              <dt className="text-neutro-500">Programa</dt>
              <dd className="font-medium text-marca-900 sm:text-right">
                {orden.programa.titulo}
              </dd>
            </div>
            <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-4">
              <dt className="text-neutro-500">Referencia</dt>
              <dd className="break-all font-mono text-marca-900">
                {orden.referencia}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-neutro-500">Estado</dt>
              <dd className="font-medium text-exito-600">Aprobada</dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-neutro-200 pt-3">
              <dt className="font-medium text-neutro-600">Total</dt>
              <dd className="font-display text-lg font-bold text-marca-900">
                {orden.montoCOP === 0 ? "Gratuito" : formatoCOP(orden.montoCOP)}
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <BotonEnlace href={destino} tamano="lg">
              {orden.programa.curso ? "Comenzar curso" : "Ver programa"}
              <IconoFlechaDerecha className="size-[18px]" />
            </BotonEnlace>
            <BotonEnlace href="/panel" variante="secundario" tamano="lg">
              Ir a mi panel
            </BotonEnlace>
          </div>
        </Tarjeta>
      </div>
    </>
  );
}
