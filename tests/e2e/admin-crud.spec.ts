import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { CUENTA_ADMIN, ingresar, salir } from "./ayudas";

test.describe("Administración", () => {
  test("restringe el back office a cuentas administradoras", async ({ page }) => {
    await ingresar(page);
    await page.goto("/admin");
    await page.waitForURL("**/panel");
    await expect(page.getByRole("heading", { level: 1 })).not.toContainText("Administración");
  });

  test("persiste creación y edición de programas y publicaciones", async ({ page }) => {
    const sufijo = randomUUID().slice(0, 8);
    const slugPrograma = `qa-admin-programa-${sufijo}`;
    const slugPublicacion = `qa-admin-publicacion-${sufijo}`;

    await ingresar(page, CUENTA_ADMIN, "/admin");
    await expect(page.getByRole("heading", { name: "Administración ENCLAVE" })).toBeVisible();

    await page.goto("/admin/programas");
    await page.getByRole("link", { name: "Editar" }).first().click();
    await expect(page.locator("#temario")).not.toHaveValue(/\[object Object\]/);

    await page.goto("/admin/programas/nuevo");
    await page.fill("#titulo", `Programa QA ${sufijo}`);
    await page.fill("#slug", slugPrograma);
    await page.fill("#resumen", "Resumen persistente para la prueba administrativa.");
    await page.fill("#descripcion", "Descripción creada desde la interfaz real del back office de ENCLAVE.");
    await page.selectOption("#expertoId", { index: 1 });
    await page.fill("#temario", "Primer módulo\nSegundo módulo");
    await page.fill("#resultados", "Aplicar los contenidos");
    await page.fill("#requisitos", "Ninguno");
    await page.fill("#dirigidoA", "Profesionales del derecho");
    await page.getByRole("button", { name: "Guardar programa" }).click();
    await expect(page.getByText("Programa guardado correctamente.")).toBeVisible();

    const tituloEditado = `Programa QA editado ${sufijo}`;
    await page.fill("#titulo", tituloEditado);
    await page.getByRole("button", { name: "Guardar programa" }).click();
    await expect(page.getByText("Programa guardado correctamente.")).toBeVisible();
    await page.reload();
    await expect(page.locator("#titulo")).toHaveValue(tituloEditado);

    await page.goto(`/admin/programas?q=${sufijo}`);
    const filaPrograma = page.getByRole("row", { name: new RegExp(tituloEditado) });
    await expect(filaPrograma).toContainText("Publicado");
    await filaPrograma.getByRole("button", { name: "Despublicar" }).click();
    await expect(filaPrograma).toContainText("Borrador");
    await page.goto(`/programas/${slugPrograma}`);
    await expect(page.getByRole("heading", { name: "No encontramos esta pagina" })).toBeVisible();

    await page.goto("/admin/observatorio/nuevo");
    await page.fill("#titulo", `Publicación QA ${sufijo}`);
    await page.fill("#slug", slugPublicacion);
    await page.fill("#resumen", "Resumen editorial creado en la prueba de persistencia.");
    await page.fill("#cuerpo", "Primer párrafo de análisis.\n\nSegundo párrafo con conclusión.");
    await page.fill("#fuente", "ENCLAVE QA");
    await page.fill("#urlFuente", "https://www.enclaveasesorias.com/");
    await page.getByRole("button", { name: "Guardar publicación" }).click();
    await expect(page.getByText("Publicación guardada correctamente.")).toBeVisible();
    await page.reload();
    await expect(page.locator("#slug")).toHaveValue(slugPublicacion);

    await salir(page);
  });
});
