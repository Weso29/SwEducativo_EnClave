import type { Page } from "@playwright/test";

export const CUENTA_ESTUDIANTE = {
  email: "estudiante@enclave.co",
  clave: "Enclave2026",
};

export const CUENTA_ADMIN = {
  email: "admin@enclave.co",
  clave: "Enclave2026",
};

/** Inicia sesion por la interfaz real: cubre el flujo de autenticacion. */
export async function ingresar(
  page: Page,
  cuenta = CUENTA_ESTUDIANTE,
  destino?: string,
) {
  await page.goto(destino ? `/ingresar?redirigir=${destino}` : "/ingresar");
  await page.fill("#email", cuenta.email);
  await page.fill("#password", cuenta.clave);
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/ingresar"), {
    timeout: 20_000,
  });
}

export async function salir(page: Page) {
  await page.goto("/panel");
  await page.getByRole("button", { name: "Cerrar sesion" }).click();
  await page.waitForURL("**/");
}

/**
 * Borra los registros que dejan las pruebas de back office.
 *
 * El administrador todavia no tiene accion de eliminar en la interfaz, asi que
 * la limpieza se hace contra la base. Sin esto, cada ejecucion deja una
 * publicacion "QA" que aparece como la mas reciente en la Home y en el
 * Observatorio, y ensucia la demo comercial.
 */
export async function limpiarRastroQA(sufijo: string) {
  const { PrismaClient } = await import("@prisma/client");
  const db = new PrismaClient();
  try {
    await db.publicacion.deleteMany({
      where: { slug: { contains: `qa-admin-publicacion-${sufijo}` } },
    });
    await db.programa.deleteMany({
      where: { slug: { contains: `qa-admin-programa-${sufijo}` } },
    });
  } finally {
    await db.$disconnect();
  }
}
