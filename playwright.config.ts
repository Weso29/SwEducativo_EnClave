import { defineConfig, devices } from "@playwright/test";

/**
 * Configuracion de pruebas E2E y de QA visual.
 * Reutiliza un servidor ya levantado en 3000; si no lo hay, lo arranca.
 */
export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"]],

  use: {
    baseURL: "http://localhost:3000",
    locale: "es-CO",
    timezoneId: "America/Bogota",
    trace: "retain-on-failure",
    // globals.css desactiva el scroll suave bajo prefers-reduced-motion. Sin
    // esto, la cabecera fija intercepta clics mientras la pagina se desplaza.
    contextOptions: { reducedMotion: "reduce" },
  },

  projects: [
    {
      name: "escritorio",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
    },
  ],

  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
