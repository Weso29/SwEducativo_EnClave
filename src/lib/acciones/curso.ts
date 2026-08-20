"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requerirUsuario } from "@/lib/auth/session";
import { obtenerLms } from "@/lib/lms";
import { emitirCertificadoSiCorresponde } from "@/lib/certificados";

export type ResultadoMarcado = {
  ok: boolean;
  porcentaje: number;
  completado: boolean;
  siguienteSlug: string | null;
  certificadoCodigo?: string;
  mensaje?: string;
};

/**
 * Marca un modulo como finalizado y devuelve el estado del curso ya
 * recalculado, para que la UI pueda dar el siguiente paso sin recargar.
 */
export async function marcarItemCompletado(
  itemId: string,
  puntaje?: number,
): Promise<ResultadoMarcado> {
  const usuario = await requerirUsuario();
  const lms = obtenerLms();

  const item = await db.itemCurso.findUnique({
    where: { id: itemId },
    select: {
      seccion: {
        select: {
          curso: {
            select: { id: true, programa: { select: { id: true, slug: true } } },
          },
        },
      },
    },
  });

  if (!item) return { ok: false, porcentaje: 0, completado: false, siguienteSlug: null };

  const { curso } = item.seccion;

  // Solo progresa quien esta matriculado.
  const matriculado = await lms.estaMatriculado(usuario.id, curso.programa.id);
  if (!matriculado) {
    return {
      ok: false,
      porcentaje: 0,
      completado: false,
      siguienteSlug: null,
      mensaje: "No esta matriculado en este programa.",
    };
  }

  await lms.marcarItem(usuario.id, itemId, { completado: true, puntaje });

  const progreso = await lms.obtenerProgreso(usuario.id, curso.id);

  let certificadoCodigo: string | undefined;
  if (progreso.completado) {
    const certificado = await emitirCertificadoSiCorresponde(
      usuario.id,
      curso.programa.id,
    );
    certificadoCodigo = certificado?.codigo;
  }

  revalidatePath(`/curso/${curso.programa.slug}`);
  revalidatePath("/panel");
  revalidatePath("/mis-programas");

  return {
    ok: true,
    porcentaje: progreso.porcentaje,
    completado: progreso.completado,
    siguienteSlug: progreso.siguienteItemSlug,
    certificadoCodigo,
  };
}
