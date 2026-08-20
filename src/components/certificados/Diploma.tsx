import { Marca } from "@/components/marca/Logo";
import { formatoFecha } from "@/lib/utils";

/**
 * Diploma. Se renderiza en servidor y se imprime tal cual: la clase
 * `no-imprimir` de globals.css oculta el resto de la interfaz.
 */
export function Diploma({
  codigo,
  participante,
  programa,
  horas,
  emitidoEn,
  qrDataUrl,
  urlVerificacion,
}: {
  codigo: string;
  participante: string;
  programa: string;
  horas: number;
  emitidoEn: Date;
  qrDataUrl: string;
  urlVerificacion: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-lg border-2 border-marca-800 bg-white shadow-[var(--shadow-elevada)]">
      {/* Filete superior */}
      <div className="h-2 bg-marca-900" />

      <div className="px-6 py-10 text-center sm:px-12 sm:py-14">
        <div className="flex justify-center">
          <Marca className="scale-110" />
        </div>

        <p className="mt-7 text-[11px] font-semibold uppercase tracking-[0.24em] text-acento-600">
          Formación jurídica y preparación profesional
        </p>

        <h1 className="mt-6 font-display text-3xl font-bold tracking-tight text-marca-900 sm:text-4xl">
          Certificado de participación
        </h1>

        <p className="mt-8 text-sm text-neutro-500">Se certifica que</p>
        <p className="mt-2 font-display text-2xl font-bold text-marca-900 sm:text-3xl">
          {participante}
        </p>

        <p className="mt-6 text-sm text-neutro-500">
          cursó y aprobó satisfactoriamente el programa
        </p>
        <p className="mx-auto mt-2 max-w-xl font-display text-xl font-semibold leading-snug text-marca-800">
          {programa}
        </p>

        <p className="mt-6 text-sm text-neutro-600">
          con una intensidad de{" "}
          <span className="font-semibold text-marca-900">{horas} horas</span>
          {" académicas."}
        </p>

        <div className="mx-auto mt-10 flex max-w-lg flex-col items-center gap-8 border-t border-neutro-200 pt-8 sm:flex-row sm:justify-between">
          <div className="text-center sm:text-left">
            <p className="text-[11px] uppercase tracking-wide text-neutro-400">
              Fecha de expedición
            </p>
            <p className="mt-1 text-sm font-semibold text-marca-900">
              {formatoFecha(emitidoEn)}
            </p>

            <p className="mt-4 text-[11px] uppercase tracking-wide text-neutro-400">
              Código de verificación
            </p>
            <p className="mt-1 font-mono text-sm font-semibold tracking-wider text-marca-900">
              {codigo}
            </p>
          </div>

          <div className="text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrDataUrl}
              alt={`Codigo QR para verificar el certificado ${codigo}`}
              width={112}
              height={112}
              className="mx-auto size-28 rounded border border-neutro-200"
            />
            <p className="mt-2 text-[10px] text-neutro-400">
              Verifique en linea
            </p>
          </div>
        </div>

        <p className="mt-8 break-all text-[10px] text-neutro-400">
          {urlVerificacion}
        </p>

        <p className="mt-6 text-[10px] leading-relaxed text-neutro-400">
          Certificado emitido por ENCLAVE Formación en entorno de validación del producto.
        </p>
      </div>

      <div className="h-2 bg-acento-400" />
    </div>
  );
}
