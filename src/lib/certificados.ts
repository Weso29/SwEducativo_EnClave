import "server-only";
import { randomBytes } from "node:crypto";
import { db } from "@/lib/db";

/**
 * Emision de certificados.
 *
 * El codigo es el identificador verificable publicamente y debe ser legible
 * en voz alta: ENC-<anio>-<6 hex>. La verificacion vive en /verificar/<codigo>
 * y no requiere sesion.
 */

export function generarCodigoCertificado(): string {
  const anio = new Date().getFullYear();
  const sufijo = randomBytes(3).toString("hex").toUpperCase();
  return `ENC-${anio}-${sufijo}`;
}

/**
 * Emite el certificado del programa si el usuario lo completo y aun no lo
 * tiene. Idempotente: devuelve el existente si ya fue emitido.
 */
export async function emitirCertificadoSiCorresponde(
  userId: string,
  programaId: string,
) {
  const existente = await db.certificado.findFirst({
    where: { userId, programaId },
  });
  if (existente) return existente;

  const matricula = await db.matricula.findUnique({
    where: { userId_programaId: { userId, programaId } },
  });
  if (!matricula || matricula.progresoPct < 100) return null;

  const [usuario, programa] = await Promise.all([
    db.user.findUnique({ where: { id: userId } }),
    db.programa.findUnique({ where: { id: programaId } }),
  ]);
  if (!usuario || !programa) return null;

  return db.certificado.create({
    data: {
      codigo: generarCodigoCertificado(),
      userId,
      programaId,
      horas: programa.certificaHoras || programa.intensidad,
      nombreParticipante: `${usuario.nombre} ${usuario.apellido}`,
      nombrePrograma: programa.titulo,
    },
  });
}
