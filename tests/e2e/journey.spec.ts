import { test, expect, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { CURSO_IA } from "../../prisma/contenido/curso-ia";

/**
 * Journey E2E de referencia: el recorrido comercial completo, del descubrimiento
 * al certificado verificado.
 *
 * Se registra una cuenta nueva en cada ejecucion para que la prueba sea
 * repetible sin resembrar: el usuario demo ya viene con matriculas y el paso
 * de checkout no podria repetirse sobre el.
 */

const CURSO_SLUG = CURSO_IA.programaSlug;

type PreguntaQuiz = {
  id: string;
  respuesta: string;
};

/** Completa un modulo segun su tipo y espera la confirmacion en pantalla. */
async function completarModulo(
  page: Page,
  item: (typeof CURSO_IA.secciones)[number]["items"][number],
) {
  await page.goto(`/curso/${CURSO_SLUG}/${item.slug}`);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    item.titulo,
  );

  if (item.tipo === "actividad") {
    await page.fill(
      "#reflexion",
      "Reviso cada mes cuarenta contratos de prestacion de servicios para verificar las clausulas de confidencialidad. Consume ocho horas mensuales y el costo de un error es alto porque compromete informacion reservada del despacho.",
    );
    await page.getByRole("button", { name: "Entregar actividad" }).click();
  } else if (item.tipo === "cuestionario") {
    const preguntas = (item.contenido.preguntas ?? []) as PreguntaQuiz[];
    for (const pregunta of preguntas) {
      await page
        .locator(`input[name="${pregunta.id}"][value="${pregunta.respuesta}"]`)
        .check();
    }
    await page.getByRole("button", { name: "Calificar cuestionario" }).click();
    // Respondiendo todo bien el puntaje debe ser 100 y quedar aprobado.
    await expect(page.getByText("Aprobado.", { exact: false })).toBeVisible({
      timeout: 20_000,
    });
  } else {
    await page.getByRole("button", { name: "Marcar como completado" }).click();
  }

  await expect(page.getByText("Modulo completado").first()).toBeVisible({
    timeout: 20_000,
  });
}

test.describe("Journey principal", () => {
  // El recorrido completo atraviesa 13 pantallas y completa un curso entero.
  test.setTimeout(240_000);

  test("del descubrimiento al certificado verificado", async ({ page }) => {
    // UUID por caso: funciona tambien con --repeat-each y con reintentos, sin
    // depender de limpiar la base entre ejecuciones.
    const CUENTA = {
      nombre: "Camila",
      apellido: "Torres Pineda",
      email: `journey.${randomUUID()}@enclave.test`,
      clave: "Enclave2026",
    };
    /* ---------------------------------------------------- 1. Descubrimiento */
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /Formación jurídica y preparación profesional/ }),
    ).toBeVisible();

    /* -------------------------------------------------- 2. Explorar catalogo */
    await page
      .getByRole("link", { name: "Explorar programas", exact: true })
      .first()
      .click();
    await page.waitForURL("**/programas");
    await expect(
      page.getByRole("heading", { name: "Catalogo de programas" }),
    ).toBeVisible();

    // El filtro es funcional: todos los resultados deben ser masterclasses.
    await page.selectOption('select[aria-label="Filtrar por tipo"]', "masterclass");
    await page.waitForURL(/tipo=masterclass/);
    const titulos = page.locator("article h3");
    await expect(titulos.first()).toBeVisible();
    for (const texto of await titulos.allInnerTexts()) {
      expect(texto).toMatch(/Masterclass/i);
    }

    /* ------------------------------------------------------- 3. Abrir ficha */
    await page.goto(`/programas/${CURSO_SLUG}`);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Inteligencia Artificial aplicada al Derecho",
    );
    await expect(page.getByRole("heading", { name: "Temario" })).toBeVisible();

    /* --------------------------------------------------------- 4. Registro */
    await page.getByRole("link", { name: "Crear cuenta" }).first().click();
    await page.waitForURL("**/registro**");

    await page.fill("#nombre", CUENTA.nombre);
    await page.fill("#apellido", CUENTA.apellido);
    await page.fill("#email", CUENTA.email);
    await page.fill("#password", CUENTA.clave);
    await page.fill("#ciudad", "Cali");
    await page.fill("#profesion", "Abogada");
    await page.getByRole("button", { name: "Crear cuenta" }).click();

    // El registro deja sesion iniciada: no se pide autenticarse dos veces.
    await page.waitForURL((url) => !url.pathname.startsWith("/registro"), {
      timeout: 30_000,
    });

    /* -------------------------------------------------------- 5. Matricula */
    await page.goto(`/programas/${CURSO_SLUG}`);
    await page.getByRole("link", { name: /Matricularme/ }).click();
    await page.waitForURL(`**/checkout/${CURSO_SLUG}`);

    await expect(page.getByText("Pasarela en modo demostracion")).toBeVisible();
    await page.getByRole("button", { name: /^Pagar/ }).click();

    await expect(
      page.getByRole("heading", { name: "Matricula confirmada" }),
    ).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText(/ENC-\d{8}-/)).toBeVisible();
    await expect(page).toHaveURL(/\/checkout\/confirmacion\/ENC-/);

    // La confirmacion es una vista persistida: sobrevive una recarga directa.
    await page.reload();
    await expect(
      page.getByRole("heading", { name: "Matricula confirmada" }),
    ).toBeVisible();
    await expect(page.getByText(/ENC-\d{8}-/)).toBeVisible();

    /* -------------------------------------------------------- 6. Dashboard */
    await page.getByRole("link", { name: "Ir a mi panel" }).click();
    await page.waitForURL("**/panel");
    await expect(page.getByText("PROGRAMAS ACTIVOS")).toBeVisible();
    // El panel debe proponer el siguiente modulo pendiente del curso recien
    // matriculado, con su enlace para retomar el estudio.
    await expect(page.getByText("Su siguiente paso")).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Continuar estudiando/ }),
    ).toBeVisible();

    /* ------------------------------------- 7. Recorrer y completar el curso */
    await page.goto(`/curso/${CURSO_SLUG}`);
    await expect(page.getByText("Contenido del curso")).toBeVisible();
    await expect(page.getByText("0%").first()).toBeVisible();

    const modulos = CURSO_IA.secciones.flatMap((s) => s.items);
    for (const modulo of modulos) {
      await completarModulo(page, modulo);
    }

    /* ---------------------------------------------------- 8. Ver progreso */
    await page.goto(`/curso/${CURSO_SLUG}`);
    await expect(page.getByText("100%").first()).toBeVisible();
    await expect(page.getByText("Curso completado")).toBeVisible();

    /* ------------------------------------------------------ 9. Ruta al Cargo */
    await page.goto("/ruta-al-cargo");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Que es el IPC" })).toBeVisible();

    /* --------------------------------------------- 10. Responder diagnostico */
    await page.goto("/ruta-al-cargo/diagnostico/juez-municipal");
    await expect(page.getByText("Pregunta 1 de 12")).toBeVisible();

    for (let i = 0; i < 12; i++) {
      await page.locator('input[type="radio"]').first().check();
      if (i < 11) await page.getByRole("button", { name: "Siguiente" }).click();
    }
    await page.getByRole("button", { name: "Finalizar diagnostico" }).first().click();

    /* -------------------------------------------------------------- 11. IPC */
    await page.waitForURL("**/ruta-al-cargo/resultado/**", { timeout: 60_000 });
    await expect(
      page.getByRole("heading", { name: /Su indice de preparacion es \d+ sobre 100/ }),
    ).toBeVisible();
    await expect(page.getByText("Resultado por competencia")).toBeVisible();
    await expect(page.getByText("Brechas por cerrar")).toBeVisible();
    // Los tres factores documentados del indice deben estar a la vista.
    await expect(page.getByText("DESEMPENO")).toBeVisible();
    await expect(page.getByText("COBERTURA FORMATIVA")).toBeVisible();
    await expect(page.getByText("CONSISTENCIA")).toBeVisible();

    // El diagnostico debe cubrir las cinco competencias del cargo.
    await expect(page.getByText("Conocimientos juridicos generales").first()).toBeVisible();
    await expect(page.getByText("Etica judicial y regimen disciplinario").first()).toBeVisible();
    await expect(page.getByText("Gestion judicial y competencias digitales").first()).toBeVisible();

    /* ------------------------------------------------------- 12. Simulacro */
    await page.goto("/simulacro/juez-municipal");
    await expect(page.getByText("Tiempo restante")).toBeVisible();

    for (let i = 0; i < 15; i++) {
      await page.locator('input[type="radio"]').first().check();
      if (i < 14) await page.getByRole("button", { name: "Siguiente" }).click();
    }
    await page.getByRole("button", { name: "Finalizar simulacro" }).first().click();

    await page.waitForURL("**/simulacro/resultado/**", { timeout: 30_000 });
    await expect(page.getByText("Revision de respuestas")).toBeVisible();
    await expect(page.getByText("Desempeno por componente")).toBeVisible();
    await expect(page.getByText("Explicacion").first()).toBeVisible();

    /* --------------------------------------------- 13. Consultar recomendacion */
    await page.goto("/ruta-al-cargo");
    await expect(page.getByText("Plan de estudio recomendado")).toBeVisible();

    /* ------------------------------------------------------- 14. Justic-IA */
    await page.goto("/justic-ia");
    await page.fill("#pregunta", "Que es la debida diligencia algoritmica?");
    await page.getByRole("button", { name: "Enviar pregunta" }).click();

    await expect(page.getByText("Fuentes utilizadas")).toBeVisible({
      timeout: 30_000,
    });
    await expect(
      page.getByText(/Fundamentos de IA aplicada al Derecho/).first(),
    ).toBeVisible();

    /* ---------------------------------------------------- 15. Observatorio */
    await page.goto("/observatorio");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.fill('input[aria-label="Buscar publicaciones"]', "expediente");
    await page.getByRole("button", { name: "Buscar" }).click();
    await page.waitForURL(/q=expediente/);
    await expect(page.locator("article h3").first()).toContainText(/expediente/i);

    await page.goto("/observatorio/prueba-electronica-criterios-autenticidad");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText("Contenido de demostracion").first()).toBeVisible();

    /* ------------------------------------------------------ 16. Certificado */
    // El certificado se emitio solo, al llegar al 100% del curso.
    await page.goto("/certificados");
    await expect(
      page.getByText("Inteligencia Artificial aplicada al Derecho").first(),
    ).toBeVisible();

    await page.getByRole("link", { name: "Ver certificado" }).first().click();
    await page.waitForURL("**/certificados/ENC-**");

    await expect(page.getByText("Certificado de participación")).toBeVisible();
    await expect(
      page.getByText(`${CUENTA.nombre} ${CUENTA.apellido}`).first(),
    ).toBeVisible();
    await expect(page.getByAltText(/Codigo QR para verificar/)).toBeVisible();

    const codigo = (await page.url().split("/").pop()) as string;
    expect(codigo).toMatch(/^ENC-\d{4}-[0-9A-F]{6}$/);

    /* ----------------------------------------- 17. Verificacion publica */
    await page.goto(`/verificar/${codigo}`);
    await expect(
      page.getByRole("heading", { name: "Certificado autentico" }),
    ).toBeVisible();
    await expect(
      page.getByText(`${CUENTA.nombre} ${CUENTA.apellido}`).first(),
    ).toBeVisible();
  });
});
