import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { randomBytes } from "node:crypto";
import { cache } from "react";
import { db } from "@/lib/db";

export const COOKIE_SESION = "enclave_sesion";
const DURACION_DIAS = 30;

export type UsuarioSesion = {
  id: string;
  email: string;
  nombre: string;
  apellido: string;
  rol: string;
  ciudad: string | null;
  profesion: string | null;
  telefono: string | null;
  bio: string | null;
  notificarNovedades: boolean;
  notificarProgreso: boolean;
};

/** Crea la sesion en base de datos y deja la cookie httpOnly. */
export async function crearSesion(userId: string): Promise<void> {
  const token = randomBytes(32).toString("hex");
  const expiraEn = new Date(Date.now() + DURACION_DIAS * 86_400_000);

  await db.session.create({ data: { token, userId, expiraEn } });

  const almacen = await cookies();
  almacen.set(COOKIE_SESION, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiraEn,
  });
}

export async function destruirSesion(): Promise<void> {
  const almacen = await cookies();
  const token = almacen.get(COOKIE_SESION)?.value;
  if (token) {
    await db.session.deleteMany({ where: { token } });
  }
  almacen.delete(COOKIE_SESION);
}

/**
 * Usuario de la peticion actual, o null. Va envuelto en cache() de React para
 * que multiples componentes del mismo render compartan una sola consulta.
 */
export const obtenerUsuario = cache(async (): Promise<UsuarioSesion | null> => {
  const almacen = await cookies();
  const token = almacen.get(COOKIE_SESION)?.value;
  if (!token) return null;

  const sesion = await db.session.findUnique({
    where: { token },
    include: { user: true },
  });

  if (!sesion || sesion.expiraEn < new Date()) return null;

  const u = sesion.user;
  return {
    id: u.id,
    email: u.email,
    nombre: u.nombre,
    apellido: u.apellido,
    rol: u.rol,
    ciudad: u.ciudad,
    profesion: u.profesion,
    telefono: u.telefono,
    bio: u.bio,
    notificarNovedades: u.notificarNovedades,
    notificarProgreso: u.notificarProgreso,
  };
});

/** Igual que obtenerUsuario pero lanza si no hay sesion. Para rutas privadas. */
export async function requerirUsuario(): Promise<UsuarioSesion> {
  const usuario = await obtenerUsuario();
  if (!usuario) redirect("/ingresar");
  return usuario;
}

export async function requerirAdmin(): Promise<UsuarioSesion> {
  const usuario = await requerirUsuario();
  if (usuario.rol !== "admin") redirect("/panel");
  return usuario;
}
