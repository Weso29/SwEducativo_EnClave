import { test, expect, type Page } from "@playwright/test";
import { CUENTA_ADMIN, ingresar } from "./ayudas";

const CARPETA = "docs/screenshots/client-review";

async function captura(page: Page, nombre: string, fullPage = false) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(250);
  await page.screenshot({ path: `${CARPETA}/${nombre}.png`, fullPage });
}

async function abrir(page: Page, href: string) {
  try {
    await page.goto(href);
  } catch (error) {
    if (!(error instanceof Error) || !error.message.includes("ERR_ABORTED")) throw error;
    await page.waitForTimeout(300);
    await page.goto(href);
  }
}

test.describe("Evidencia visual CLIENT REVIEW READY", () => {
  test("recorrido público y estudiante", async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await captura(page, "01-home-desktop", true);

    await page.goto("/programas");
    await captura(page, "02-catalogo-desktop", true);
    await page.goto("/programas/fundamentos-ia-derecho");
    await captura(page, "03-programa-desktop", true);
    await page.goto("/ingresar");
    await captura(page, "04-login-desktop", true);

    await ingresar(page);
    await page.goto("/panel");
    await captura(page, "05-dashboard-estudiante");
    await page.goto("/curso/fundamentos-ia-derecho");
    await captura(page, "06-curso");
    await abrir(page, "/ruta-al-cargo");
    await captura(page, "07-ruta-al-cargo", true);
    const resultadoHref = await page.getByRole("link", { name: "Ver resultado completo" }).getAttribute("href");
    expect(resultadoHref).toMatch(/^\/ruta-al-cargo\/resultado\//);
    await page.goto(resultadoHref!);
    if (new URL(page.url()).pathname === "/ingresar") {
      await ingresar(page);
      await page.goto(resultadoHref!);
    }
    await expect(page.getByRole("heading", { name: "Resultado de su diagnostico" })).toBeVisible();
    await captura(page, "08-resultado-ipc", true);
    await page.goto("/simulacro/juez-municipal");
    await expect(page.getByText("Tiempo restante")).toBeVisible();
    await captura(page, "09-simulador");
    await page.goto("/observatorio");
    await captura(page, "10-observatorio", true);
    await page.goto("/justic-ia");
    await captura(page, "11-justic-ia");
    await page.goto("/certificados/ENC-2026-A7F3D9");
    await captura(page, "12-certificado", true);
  });

  test("administración", async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    await ingresar(page, CUENTA_ADMIN, "/admin");
    await page.goto("/admin");
    await captura(page, "13-admin-dashboard", true);
    await page.goto("/admin/programas");
    await page.getByRole("link", { name: "Editar" }).first().click();
    await page.waitForURL("**/admin/programas/**");
    await expect(page.getByRole("heading", { name: /^Editar:/ })).toBeVisible();
    await captura(page, "14-admin-edicion-programa", true);
    await page.goto("/admin/observatorio");
    await captura(page, "15-admin-observatorio", true);
  });

  test("móvil 360 y 390", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/");
    await captura(page, "16-home-mobile-360", true);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/programas/fundamentos-ia-derecho");
    await captura(page, "17-programa-mobile-390", true);
    await ingresar(page);
    await page.goto("/panel");
    await captura(page, "18-dashboard-mobile-390", true);
    await page.goto("/justic-ia");
    await captura(page, "19-justic-ia-mobile-390", true);
    await page.goto("/certificados/ENC-2026-A7F3D9");
    await captura(page, "20-certificado-mobile-390", true);
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto("/ruta-al-cargo");
    await captura(page, "21-ruta-tablet-768", true);
  });
});
