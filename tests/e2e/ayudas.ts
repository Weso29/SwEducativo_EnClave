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
  await page.getByRole("button", { name: "Iniciar sesion" }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/ingresar"), {
    timeout: 20_000,
  });
}

export async function salir(page: Page) {
  await page.goto("/panel");
  await page.getByRole("button", { name: "Cerrar sesion" }).click();
  await page.waitForURL("**/");
}
