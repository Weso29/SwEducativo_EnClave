"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requerirUsuario } from "@/lib/auth/session";
import { obtenerLms } from "@/lib/lms";
import { generarReferencia, obtenerProveedorPago } from "@/lib/pagos";

export type EstadoCheckout = {
  error?: string;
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
  const pasarela = obtenerProveedorPago();

  // La clave unica usuario/programa convierte el envio en idempotente. Si el
  // navegador repite el POST despues de que la compra termino, se vuelve a la
  // misma confirmacion en lugar de crear otra orden.
  const ordenExistente = await db.orden.findUnique({
    where: {
      userId_programaId: { userId: usuario.id, programaId: programa.id },
    },
  });

  if (ordenExistente?.estado === "pagada") {
    await lms.matricular(
      usuario.id,
      programa.id,
      programa.gratuito ? "gratuito" : "checkout",
    );
    redirect(`/checkout/confirmacion/${ordenExistente.referencia}`);
  }

  if (await lms.estaMatriculado(usuario.id, programa.id)) {
    return { error: "Ya esta matriculado en este programa." };
  }

  const monto = programa.gratuito ? 0 : programa.precioCOP;
  const orden = await db.orden.upsert({
    where: {
      userId_programaId: { userId: usuario.id, programaId: programa.id },
    },
    create: {
      referencia: generarReferencia(),
      userId: usuario.id,
      programaId: programa.id,
      montoCOP: monto,
      proveedor: pasarela.nombre,
    },
    // Una orden fallida o interrumpida se reintenta con la misma referencia.
    update: { estado: "pendiente", proveedor: pasarela.nombre, montoCOP: monto },
  });

  const resultado = await pasarela.procesar({
    referencia: orden.referencia,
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
  revalidatePath(`/checkout/confirmacion/${orden.referencia}`);

  // POST/redirect/GET: la confirmacion queda respaldada por la orden y puede
  // recargarse o abrirse directamente sin depender del estado de React.
  redirect(`/checkout/confirmacion/${orden.referencia}`);
}
