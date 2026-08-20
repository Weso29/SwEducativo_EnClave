"use server";

import { db } from "@/lib/db";
import { requerirUsuario } from "@/lib/auth/session";
import { obtenerProveedorIA, type Fuente } from "@/lib/ai";

export type RespuestaChat = {
  ok: boolean;
  conversacionId?: string;
  contenido?: string;
  fuentes?: Fuente[];
  sugerencias?: string[];
  proveedor?: string;
  error?: string;
};

/**
 * Envia una pregunta a Justic-IA y persiste el intercambio.
 * La eleccion del proveedor la resuelve obtenerProveedorIA(); esta accion no
 * sabe si detras hay un modelo real o el modo demostracion.
 */
export async function preguntarAJusticIA(
  pregunta: string,
  conversacionId?: string,
): Promise<RespuestaChat> {
  const usuario = await requerirUsuario();
  const texto = pregunta.trim();

  if (texto.length < 3) {
    return { ok: false, error: "Escriba una pregunta un poco mas larga." };
  }
  if (texto.length > 1000) {
    return { ok: false, error: "La pregunta es demasiado larga (maximo 1000 caracteres)." };
  }

  // Conversacion existente del usuario, o una nueva titulada con la pregunta.
  let conversacion = conversacionId
    ? await db.conversacion.findFirst({
        where: { id: conversacionId, userId: usuario.id },
        include: { mensajes: { orderBy: { creadoEn: "asc" } } },
      })
    : null;

  if (!conversacion) {
    const creada = await db.conversacion.create({
      data: {
        userId: usuario.id,
        titulo: texto.length > 60 ? `${texto.slice(0, 57)}...` : texto,
      },
    });
    conversacion = { ...creada, mensajes: [] };
  }

  await db.mensaje.create({
    data: {
      conversacionId: conversacion.id,
      rol: "usuario",
      contenido: texto,
    },
  });

  const proveedor = obtenerProveedorIA();

  try {
    const respuesta = await proveedor.responder(
      texto,
      conversacion.mensajes.map((m) => ({
        rol: m.rol as "usuario" | "asistente",
        contenido: m.contenido,
      })),
      {},
    );

    await db.mensaje.create({
      data: {
        conversacionId: conversacion.id,
        rol: "asistente",
        contenido: respuesta.contenido,
        fuentes: JSON.stringify(respuesta.fuentes),
      },
    });

    return {
      ok: true,
      conversacionId: conversacion.id,
      contenido: respuesta.contenido,
      fuentes: respuesta.fuentes,
      sugerencias: respuesta.sugerencias,
      proveedor: respuesta.proveedor,
    };
  } catch (error) {
    console.error("[justic-ia] fallo el proveedor:", error);
    return {
      ok: false,
      conversacionId: conversacion.id,
      error:
        "El asistente no pudo responder en este momento. Intente de nuevo en unos segundos.",
    };
  }
}

export async function borrarConversacion(id: string): Promise<void> {
  const usuario = await requerirUsuario();
  await db.conversacion.deleteMany({ where: { id, userId: usuario.id } });
}
