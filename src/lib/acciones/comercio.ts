"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requerirUsuario } from "@/lib/auth/session";
import { obtenerLms } from "@/lib/lms";
import { generarReferencia, obtenerProveedorPago } from "@/lib/pagos";

export type EstadoCheckout = {
  error?: string;
  referencia?: string;
  autorizacion?: string;
  mensaje?: string;
};

/**
 * Flujo comercial completo: crea la orden, la procesa con el proveedor
 * configurado y, si el pago es aprobado, matricula al usuario.
 */
export async function procesarCompra(
  _previo: EstadoCheckout,
  datos: FormData,
): Promise<EstadoCheckout> {
  const usuario = await requerirUsuario();
  const programaSlug = String(datos.get("programaSlug") ?? "");
  const metodo = String(datos.get("metodo") ?? "tarjeta-demo");

  const programa = await db.programa.findUnique({ where: { slug: programaSlug } });
  if (!programa) return { error: "El programa no existe." };

  const lms = obtenerLms();

  if (await lms.estaMatriculado(usuario.id, programa.id)) {
    return { error: "Ya esta matriculado en este programa." };
  }

  const referencia = generarReferencia();
  const monto = programa.gratuito ? 0 : programa.precioCOP;

  const orden = await db.orden.create({
    data: {
      referencia,
      userId: usuario.id,
      programaId: programa.id,
      montoCOP: monto,
      proveedor: obtenerProveedorPago().nombre,
    },
  });

  const pasarela = obtenerProveedorPago();
  const resultado = await pasarela.procesar({
    referencia,
    montoCOP: monto,
    descripcion: programa.titulo,
    emailComprador: usuario.email,
    metodo: metodo === "pse-demo" ? "pse-demo" : "tarjeta-demo",
  });

  if (!resultado.exitoso) {
    await db.orden.update({
      where: { id: orden.id },
      data: { estado: "fallida" },
    });
    return { error: resultado.mensaje };
  }

  await db.orden.update({
    where: { id: orden.id },
    data: { estado: "pagada", pagadoEn: new Date() },
  });

  await lms.matricular(
    usuario.id,
    programa.id,
    programa.gratuito ? "gratuito" : "checkout",
  );

  revalidatePath("/panel");
  revalidatePath("/mis-programas");
  revalidatePath(`/programas/${programaSlug}`);

  return {
    referencia,
    autorizacion: resultado.autorizacion ?? undefined,
    mensaje: resultado.mensaje,
  };
}
