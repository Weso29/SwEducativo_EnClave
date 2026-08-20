import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requerirUsuario } from "@/lib/auth/session";
import { EncabezadoPagina } from "@/components/app/EncabezadoPagina";
import { Aviso, BotonEnlace, Tarjeta } from "@/components/ui";
import { Diploma } from "@/components/certificados/Diploma";
import { BotonImprimir } from "@/components/certificados/BotonImprimir";
import { qrVerificacion, urlVerificacion } from "@/lib/qr";

export const metadata: Metadata = { title: "Certificado" };
export const dynamic = "force-dynamic";

export default async function PaginaCertificado({
  params,
}: {
  params: Promise<{ codigo: string }>;
}) {
  const { codigo } = await params;
  const usuario = await requerirUsuario();

  const certificado = await db.certificado.findUnique({
    where: { codigo },
    include: { programa: { select: { slug: true } } },
  });

  if (!certificado || certificado.userId !== usuario.id) notFound();

  const [qr, url] = await Promise.all([
    qrVerificacion(certificado.codigo),
    Promise.resolve(urlVerificacion(certificado.codigo)),
  ]);

  return (
    <>
      <div className="no-imprimir">
        <EncabezadoPagina
          volver={{ href: "/certificados", etiqueta: "Mis certificados" }}
          sobretitulo="Certificacion"
          titulo="Su certificado"
          accion={
            <div className="flex flex-wrap gap-2">
              <BotonImprimir />
              <BotonEnlace href={`/verificar/${certificado.codigo}`} variante="secundario">
                Pagina de verificacion
              </BotonEnlace>
            </div>
          }
        />
      </div>

      <div className="mx-auto max-w-3xl">
        <Diploma
          codigo={certificado.codigo}
          participante={certificado.nombreParticipante}
          programa={certificado.nombrePrograma}
          horas={certificado.horas}
          emitidoEn={certificado.emitidoEn}
          qrDataUrl={qr}
          urlVerificacion={url}
        />

        <div className="no-imprimir mt-6">
          <Aviso tono="info" titulo="Verificacion publica">
            Cualquier persona puede comprobar la autenticidad de este certificado
            escaneando el QR o consultando el codigo{" "}
            <strong className="font-mono">{certificado.codigo}</strong> en la
            pagina de verificacion. No se requiere iniciar sesion.
          </Aviso>
        </div>
      </div>
    </>
  );
}
