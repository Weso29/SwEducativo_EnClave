import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

/**
 * Hash de contrasenas con scrypt de la libreria estandar de Node.
 * Suficiente y sin dependencias nativas para el prototipo; si el producto
 * pasa a produccion se sustituye por argon2id manteniendo esta interfaz.
 */

const LONGITUD_CLAVE = 64;

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derivada = scryptSync(password, salt, LONGITUD_CLAVE).toString("hex");
  return `scrypt:${salt}:${derivada}`;
}

export function verificarPassword(password: string, hash: string): boolean {
  const partes = hash.split(":");
  if (partes.length !== 3 || partes[0] !== "scrypt") return false;

  const [, salt, esperado] = partes;
  const derivada = scryptSync(password, salt, LONGITUD_CLAVE);
  const bufferEsperado = Buffer.from(esperado, "hex");

  if (bufferEsperado.length !== derivada.length) return false;
  return timingSafeEqual(derivada, bufferEsperado);
}

/** Reglas minimas de contrasena expuestas al formulario de registro. */
export function validarPassword(password: string): string | null {
  if (password.length < 8) return "La contrasena debe tener al menos 8 caracteres.";
  if (!/[a-zA-Z]/.test(password)) return "La contrasena debe incluir al menos una letra.";
  if (!/[0-9]/.test(password)) return "La contrasena debe incluir al menos un numero.";
  return null;
}
