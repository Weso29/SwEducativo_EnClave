import "server-only";
import QRCode from "qrcode";

/** URL publica de verificacion de un certificado. */
export function urlVerificacion(codigo: string): string {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  return `${base.replace(/\/$/, "")}/verificar/${codigo}`;
}

/** QR como data URI, incrustable directamente en el diploma. */
export async function qrVerificacion(codigo: string): Promise<string> {
  return QRCode.toDataURL(urlVerificacion(codigo), {
    errorCorrectionLevel: "M",
    margin: 1,
    width: 224,
    color: { dark: "#0e1d33", light: "#ffffff" },
  });
}
