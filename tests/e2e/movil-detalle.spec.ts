import { test, type Page } from "@playwright/test";
import { ingresar } from "./ayudas";

/**
 * Inspeccion movil por ventanas: capturas del tamano exacto del viewport en
 * varias posiciones de scroll. Las capturas de pagina completa en movil salen
 * demasiado altas para revisarlas a simple vista.
 */

const CARPETA = "docs/screenshots/movil";

async function ventana(page: Page, nombre: string, scrollY = 0) {
  await page.evaluate((y) => window.scrollTo(0, y), scrollY);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${CARPETA}/${nombre}.png`, fullPage: false });
}

/** Detecta desbordes horizontales, el defecto mas comun en 360px. */
async function desborde(page: Page): Promise<number> {
  return page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
}

test.describe("Movil 360x800 - el ancho mas estrecho soportado", () => {
  test.use({ viewport: { width: 360, height: 800 } });

  test("recorrido en 360px sin desbordes", async ({ page }) => {
    const rutas: [string, string][] = [
      ["/", "360-home"],
      ["/programas", "360-catalogo"],
      ["/programas/fundamentos-ia-derecho", "360-ficha"],
      ["/ingresar", "360-ingresar"],
    ];

    for (const [ruta, nombre] of rutas) {
      await page.goto(ruta);
      await ventana(page, nombre);
      const exceso = await desborde(page);
      if (exceso > 0) {
        throw new Error(`Desborde horizontal de ${exceso}px en ${ruta}`);
      }
    }

    await ingresar(page);

    const privadas: [string, string][] = [
      ["/panel", "360-panel"],
      ["/curso/fundamentos-ia-derecho", "360-curso"],
      ["/ruta-al-cargo", "360-ruta"],
      ["/simulacro/juez-municipal", "360-simulacro"],
      ["/observatorio", "360-observatorio"],
      ["/justic-ia", "360-justicia"],
      ["/certificados/ENC-2026-A7F3D9", "360-certificado"],
      ["/perfil", "360-perfil"],
    ];

    for (const [ruta, nombre] of privadas) {
      await page.goto(ruta);
      await ventana(page, nombre);
      const exceso = await desborde(page);
      if (exceso > 0) {
        throw new Error(`Desborde horizontal de ${exceso}px en ${ruta}`);
      }
    }
  });

  test("menu lateral movil", async ({ page }) => {
    await ingresar(page);
    await page.goto("/panel");
    await page.getByRole("button", { name: "Abrir menu de navegacion" }).click();
    await page.waitForTimeout(400);
    await ventana(page, "360-menu-abierto");
  });
});

test.describe("Tableta 768x1024", () => {
  test.use({ viewport: { width: 768, height: 1024 } });

  test("pantallas clave en tableta", async ({ page }) => {
    await page.goto("/");
    await ventana(page, "768-home");

    await page.goto("/programas");
    await ventana(page, "768-catalogo");

    await ingresar(page);

    await page.goto("/panel");
    await ventana(page, "768-panel");

    await page.goto("/ruta-al-cargo");
    await ventana(page, "768-ruta");
  });
});

test.describe("Portatil 1366x768", () => {
  test.use({ viewport: { width: 1366, height: 768 } });

  test("pantallas clave en portatil", async ({ page }) => {
    await page.goto("/");
    await ventana(page, "1366-home");

    await ingresar(page);
    await page.goto("/panel");
    await ventana(page, "1366-panel");

    await page.goto("/justic-ia");
    await ventana(page, "1366-justicia");
  });
});
