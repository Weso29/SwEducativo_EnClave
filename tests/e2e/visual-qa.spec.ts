import { test, expect, type Page } from "@playwright/test";
import { ingresar, CUENTA_ADMIN } from "./ayudas";

/**
 * QA visual: recorre las pantallas principales y guarda capturas en
 * docs/screenshots. No es una prueba de regresion por pixel: su proposito es
 * producir evidencia revisable de como se ve el producto.
 */

const CARPETA = "docs/screenshots";

const VIEWPORTS = {
  movil: { width: 390, height: 844 },
  escritorio: { width: 1440, height: 900 },
} as const;

async function capturar(page: Page, nombre: string, completa = true) {
  // Espera a que las fuentes esten listas para no capturar texto sin estilo.
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(350);
  await page.screenshot({
    path: `${CARPETA}/${nombre}.png`,
    fullPage: completa,
  });
}

test.describe("QA visual - escritorio", () => {
  test.use({ viewport: VIEWPORTS.escritorio });

  test("recorrido publico", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await capturar(page, "01-home-escritorio");

    await page.goto("/programas");
    await expect(page.getByRole("heading", { name: "Catalogo de programas" })).toBeVisible();
    await capturar(page, "02-catalogo-escritorio");

    await page.goto("/programas/fundamentos-ia-derecho");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await capturar(page, "03-ficha-programa-escritorio");

    await page.goto("/ingresar");
    await expect(page.getByRole("heading", { name: "Iniciar sesión" })).toBeVisible();
    await capturar(page, "04-ingresar-escritorio");

    await page.goto("/registro");
    await capturar(page, "05-registro-escritorio");
  });

  test("recorrido autenticado", async ({ page }) => {
    test.setTimeout(180_000);
    await ingresar(page);

    await page.goto("/panel");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await capturar(page, "06-panel-escritorio");

    await page.goto("/curso/fundamentos-ia-derecho");
    await expect(page.getByText("Contenido del curso")).toBeVisible();
    await capturar(page, "07-curso-escritorio");

    await page.goto("/curso/fundamentos-ia-derecho/sesgo-alucinacion-trazabilidad");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await capturar(page, "08-leccion-escritorio");

    await page.goto("/curso/fundamentos-ia-derecho/cuestionario-final-ia-derecho");
    await capturar(page, "09-cuestionario-escritorio");

    await page.goto("/ruta-al-cargo");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await capturar(page, "10-ruta-al-cargo-escritorio");

    // Resultado del diagnostico mas reciente: pantalla del IPC.
    await page.getByRole("link", { name: "Ver resultado completo" }).click();
    await page.waitForURL("**/ruta-al-cargo/resultado/**");
    await capturar(page, "11-ipc-resultado-escritorio");

    await page.goto("/ruta-al-cargo/diagnostico/juez-municipal");
    if (new URL(page.url()).pathname === "/ingresar") {
      await ingresar(page);
      await page.goto("/ruta-al-cargo/diagnostico/juez-municipal");
    }
    await expect(page.getByText(/Pregunta 1 de/)).toBeVisible();
    await capturar(page, "11b-diagnostico-escritorio");

    await page.goto("/simulacro");
    await capturar(page, "12-simulacro-escritorio");

    await page.goto("/simulacro/juez-municipal");
    await expect(page.getByText("Tiempo restante")).toBeVisible();
    await capturar(page, "12b-simulacro-en-curso-escritorio");

    await page.goto("/observatorio");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await capturar(page, "13-observatorio-escritorio");

    await page.goto("/observatorio/debida-diligencia-algoritmica-despachos");
    await capturar(page, "14-observatorio-detalle-escritorio");

    await page.goto("/justic-ia");
    await capturar(page, "15-justic-ia-escritorio");

    await page.goto("/certificados");
    await capturar(page, "16-certificados-escritorio");

    await page.goto("/certificados/ENC-2026-A7F3D9");
    await expect(
      page.getByRole("heading", { name: "Certificado de participación" }),
    ).toBeVisible();
    await capturar(page, "16b-certificado-diploma-escritorio");

    await page.goto("/verificar/ENC-2026-A7F3D9");
    await expect(page.getByText("Certificado autentico")).toBeVisible();
    await capturar(page, "16c-verificacion-escritorio");

    await page.goto("/perfil");
    await capturar(page, "17-perfil-escritorio");

    await page.goto("/mis-programas");
    await capturar(page, "18-mis-programas-escritorio");

    await page.goto("/checkout/masterclass-proteccion-datos");
    await expect(page.getByText("Resumen de la orden")).toBeVisible();
    await capturar(page, "19-checkout-escritorio");

    await page.goto("/checkout/confirmacion/ENC-20260706-4B1C7A");
    await expect(
      page.getByRole("heading", { name: "Matricula confirmada" }),
    ).toBeVisible();
    await capturar(page, "19b-confirmacion-escritorio");
  });

  test("administracion", async ({ page }) => {
    await ingresar(page, CUENTA_ADMIN);
    await page.goto("/admin");
    await expect(page.getByRole("heading", { name: "Administración ENCLAVE" })).toBeVisible();
    await capturar(page, "20-admin-escritorio");
  });
});

test.describe("QA visual - movil", () => {
  test.use({ viewport: VIEWPORTS.movil });

  test("pantallas clave en movil", async ({ page }) => {
    await page.goto("/");
    await capturar(page, "m01-home-movil");

    await page.goto("/programas");
    await capturar(page, "m02-catalogo-movil");

    await page.goto("/programas/fundamentos-ia-derecho");
    await capturar(page, "m03-ficha-movil");

    await ingresar(page);

    await page.goto("/panel");
    await capturar(page, "m04-panel-movil");

    await page.goto("/curso/fundamentos-ia-derecho");
    await capturar(page, "m05-curso-movil");

    await page.goto("/observatorio");
    await capturar(page, "m06-observatorio-movil");

    await page.goto("/justic-ia");
    await capturar(page, "m07-justic-ia-movil");

    await page.goto("/checkout/confirmacion/ENC-20260706-4B1C7A");
    await expect(
      page.getByRole("heading", { name: "Matricula confirmada" }),
    ).toBeVisible();
    await capturar(page, "m08-confirmacion-movil");
  });
});
