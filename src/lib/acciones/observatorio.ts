"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requerirUsuario } from "@/lib/auth/session";

export async function alternarGuardado(
  publicacionId: string,
): Promise<{ guardada: boolean }> {
  const usuario = await requerirUsuario();

  const existente = await db.publicacionGuardada.findUnique({
    where: { userId_publicacionId: { userId: usuario.id, publicacionId } },
  });

  if (existente) {
    await db.publicacionGuardada.delete({ where: { id: existente.id } });
    revalidatePath("/observatorio");
    return { guardada: false };
  }

  await db.publicacionGuardada.create({
    data: { userId: usuario.id, publicacionId },
  });
  revalidatePath("/observatorio");
  return { guardada: true };
}
