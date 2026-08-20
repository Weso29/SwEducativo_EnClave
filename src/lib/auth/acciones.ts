"use server";

import { redirect } from "next/navigation";
import { randomInt } from "node:crypto";
import { db } from "@/lib/db";
import { crearSesion, destruirSesion, requerirUsuario } from "./session";
import { hashPassword, validarPassword, verificarPassword } from "./password";

export type EstadoFormulario = {
  error?: string;
  exito?: string;
  campo?: string;
};

const RE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Solo se permiten redirecciones internas: evita open redirect. */
function destinoSeguro(valor: FormDataEntryValue | null): string {
  const destino = typeof valor === "string" ? valor : "";
  return destino.startsWith("/") && !destino.startsWith("//") ? destino : "/panel";
}

export async function accionRegistro(
  _previo: EstadoFormulario,
  datos: FormData,
): Promise<EstadoFormulario> {
  const nombre = String(datos.get("nombre") ?? "").trim();
  const apellido = String(datos.get("apellido") ?? "").trim();
  const email = String(datos.get("email") ?? "").trim().toLowerCase();
  const password = String(datos.get("password") ?? "");
  const destino = destinoSeguro(datos.get("redirigir"));

  if (!nombre || !apellido) {
    return { error: "Indique su nombre y apellido.", campo: "nombre" };
  }
  if (!RE_EMAIL.test(email)) {
    return { error: "Escriba un correo electronico valido.", campo: "email" };
  }

  const errorPassword = validarPassword(password);
  if (errorPassword) return { error: errorPassword, campo: "password" };

  const existente = await db.user.findUnique({ where: { email } });
  if (existente) {
    return {
      error: "Ya existe una cuenta con ese correo. Inicie sesion.",
      campo: "email",
    };
  }

  const usuario = await db.user.create({
    data: {
      email,
      nombre,
      apellido,
      passwordHash: hashPassword(password),
      ciudad: String(datos.get("ciudad") ?? "").trim() || null,
      profesion: String(datos.get("profesion") ?? "").trim() || null,
    },
  });

  // Se inicia sesion de inmediato: el recorrido de demostracion no debe pedir
  // autenticarse dos veces.
  await crearSesion(usuario.id);
  redirect(destino);
}

export async function accionIngreso(
  _previo: EstadoFormulario,
  datos: FormData,
): Promise<EstadoFormulario> {
  const email = String(datos.get("email") ?? "").trim().toLowerCase();
  const password = String(datos.get("password") ?? "");
  const destino = destinoSeguro(datos.get("redirigir"));

  if (!email || !password) {
    return { error: "Escriba su correo y su contrasena." };
  }

  const usuario = await db.user.findUnique({ where: { email } });
  if (!usuario || !verificarPassword(password, usuario.passwordHash)) {
    return { error: "Las credenciales no son correctas." };
  }

  await crearSesion(usuario.id);
  redirect(destino);
}

export async function accionSalir(): Promise<void> {
  await destruirSesion();
  redirect("/");
}

/**
 * Recuperacion de contrasena en modo prototipo: no hay servicio de correo
 * configurado, de modo que el codigo se genera, se persiste y se devuelve en
 * pantalla marcado como entrega simulada. Al conectar un proveedor de correo
 * solo cambia el canal de entrega.
 */
export async function accionSolicitarRecuperacion(
  _previo: EstadoFormulario,
  datos: FormData,
): Promise<EstadoFormulario & { codigo?: string }> {
  const email = String(datos.get("email") ?? "").trim().toLowerCase();

  if (!RE_EMAIL.test(email)) {
    return { error: "Escriba un correo electronico valido." };
  }

  const usuario = await db.user.findUnique({ where: { email } });

  // Respuesta uniforme: no se revela si el correo existe.
  if (!usuario) {
    return {
      exito:
        "Si existe una cuenta con ese correo, enviamos las instrucciones de recuperacion.",
    };
  }

  const codigo = String(randomInt(100_000, 1_000_000));
  await db.tokenRecuperacion.create({
    data: {
      email,
      codigo,
      expiraEn: new Date(Date.now() + 30 * 60_000),
    },
  });

  return {
    exito:
      "Si existe una cuenta con ese correo, enviamos las instrucciones de recuperacion.",
    codigo,
  };
}

export async function accionRestablecer(
  _previo: EstadoFormulario,
  datos: FormData,
): Promise<EstadoFormulario> {
  const email = String(datos.get("email") ?? "").trim().toLowerCase();
  const codigo = String(datos.get("codigo") ?? "").trim();
  const password = String(datos.get("password") ?? "");

  const errorPassword = validarPassword(password);
  if (errorPassword) return { error: errorPassword, campo: "password" };

  const token = await db.tokenRecuperacion.findFirst({
    where: { email, codigo, usado: false, expiraEn: { gt: new Date() } },
    orderBy: { creadoEn: "desc" },
  });

  if (!token) {
    return { error: "El codigo no es valido o ya expiro.", campo: "codigo" };
  }

  const usuario = await db.user.findUnique({ where: { email } });
  if (!usuario) return { error: "El codigo no es valido o ya expiro.", campo: "codigo" };

  await db.$transaction([
    db.user.update({
      where: { id: usuario.id },
      data: { passwordHash: hashPassword(password) },
    }),
    db.tokenRecuperacion.update({
      where: { id: token.id },
      data: { usado: true },
    }),
    // Cerrar sesiones abiertas tras un cambio de contrasena.
    db.session.deleteMany({ where: { userId: usuario.id } }),
  ]);

  await crearSesion(usuario.id);
  redirect("/panel");
}

export async function accionActualizarPerfil(
  _previo: EstadoFormulario,
  datos: FormData,
): Promise<EstadoFormulario> {
  const usuario = await requerirUsuario();

  const nombre = String(datos.get("nombre") ?? "").trim();
  const apellido = String(datos.get("apellido") ?? "").trim();

  if (!nombre || !apellido) {
    return { error: "El nombre y el apellido no pueden quedar vacios." };
  }

  await db.user.update({
    where: { id: usuario.id },
    data: {
      nombre,
      apellido,
      telefono: String(datos.get("telefono") ?? "").trim() || null,
      ciudad: String(datos.get("ciudad") ?? "").trim() || null,
      profesion: String(datos.get("profesion") ?? "").trim() || null,
      bio: String(datos.get("bio") ?? "").trim() || null,
      notificarNovedades: datos.get("notificarNovedades") === "on",
      notificarProgreso: datos.get("notificarProgreso") === "on",
    },
  });

  return { exito: "Sus datos quedaron actualizados." };
}
