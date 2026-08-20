import type { Metadata } from "next";
import { db } from "@/lib/db";
import { BotonEnlace, Insignia, Tarjeta } from "@/components/ui";
import {
  IconoAlerta,
  IconoCheckCirculo,
  IconoEscudo,
} from "@/components/ui/Iconos";
import { formatoFecha } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ codigo: string }>;
}): Promise<Metadata> {
  const { codigo } = await params;
  return { title: `Verificacion ${codigo}` };
}

export default async function PaginaVerificacion({
  params,
}: {
  params: Promise<{ codigo: string }>;
}) {
  const { codigo } = await params;
  const normalizado = decodeURIComponent(codigo).trim().toUpperCase();

  const certificado = await db.certificado.findUnique({
    where: { codigo: normalizado },
    include: {
      programa: {
        select: {
          titulo: true,
          modalidad: true,
          area: true,
          experto: { select: { nombre: true } },
        },
      },
    },
  });

  /* ------------------------------------------------------ No encontrado */
  if (!certificado) {
    return (
      <section className="contenedor py-16 sm:py-24">
        <div className="mx-auto max-w-lg">
          <Tarjeta className="p-8 text-center">
            <span className="mx-auto inline-flex size-14 items-center justify-center rounded-full bg-peligro-50 text-peligro-500">
              <IconoAlerta className="size-7" />
            </span>
            <h1 className="mt-5 font-display text-2xl font-bold">
              Certificado no encontrado
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-neutro-600">
              No existe ningun certificado emitido con el codigo{" "}
              <strong className="font-mono">{normalizado}</strong>. Verifique que
              lo haya escrito correctamente.
            </p>
            <BotonEnlace href="/verificar" className="mt-6">
              Intentar con otro codigo
            </BotonEnlace>
          </Tarjeta>
        </div>
      </section>
    );
  }

  /* ---------------------------------------------------------- Verificado */
  return (
    <section className="contenedor py-16 sm:py-24">
      <div className="mx-auto max-w-2xl">
        <Tarjeta className="overflow-hidden">
          <div className="border-b border-exito-100 bg-exito-50 px-6 py-8 text-center sm:px-10">
            <span className="mx-auto inline-flex size-14 items-center justify-center rounded-full bg-exito-500 text-white">
              <IconoCheckCirculo className="size-8" />
            </span>
            <h1 className="mt-5 font-display text-2xl font-bold text-exito-700 sm:text-3xl">
              Certificado autentico
            </h1>
            <p className="mt-2 text-sm text-exito-700">
              Este certificado fue emitido por ENCLAVE Formacion y se encuentra
              vigente.
            </p>
          </div>

          <div className="p-6 sm:p-10">
            <dl className="space-y-5">
              {[
                { k: "Participante", v: certificado.nombreParticipante },
                { k: "Programa", v: certificado.nombrePrograma },
                { k: "Area", v: certificado.programa.area },
                { k: "Docente responsable", v: certificado.programa.experto.nombre },
                { k: "Modalidad", v: certificado.programa.modalidad },
                {
                  k: "Intensidad",
                  v: `${certificado.horas} horas academicas`,
                },
                { k: "Fecha de expedicion", v: formatoFecha(certificado.emitidoEn) },
              ].map((d) => (
                <div
                  key={d.k}
                  className="flex flex-col gap-1 border-b border-neutro-100 pb-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                >
                  <dt className="shrink-0 text-sm text-neutro-500">{d.k}</dt>
                  <dd className="font-medium text-marca-900 sm:text-right">
                    {d.v}
                  </dd>
                </div>
              ))}

              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                <dt className="shrink-0 text-sm text-neutro-500">
                  Codigo de verificacion
                </dt>
                <dd className="font-mono font-semibold tracking-wider text-marca-900">
                  {certificado.codigo}
                </dd>
              </div>
            </dl>

            <div className="mt-8 flex items-start gap-3 rounded-lg border border-neutro-200 bg-neutro-50 p-4">
              <IconoEscudo className="mt-0.5 size-[18px] shrink-0 text-neutro-400" />
              <p className="text-xs leading-relaxed text-neutro-600">
                La verificacion se realiza contra el registro de emision de la
                plataforma. Este entorno es un prototipo de demostracion: el
                certificado corresponde a datos de prueba.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              <BotonEnlace href="/verificar" variante="secundario">
                Verificar otro certificado
              </BotonEnlace>
              <BotonEnlace href="/programas">Ver programas</BotonEnlace>
            </div>
          </div>
        </Tarjeta>

        <div className="mt-6 text-center">
          <Insignia tono="neutro">
            Consulta publica - no requiere iniciar sesion
          </Insignia>
        </div>
      </div>
    </section>
  );
}
