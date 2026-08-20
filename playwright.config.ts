import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.ENCLAVE_E2E_BASE_URL ?? "http://localhost:3000";
const port = new URL(baseURL).port || "3000";

/**
 * Configuracion de pruebas E2E y de QA visual.
 *
 * Se ejecuta contra el servidor de PRODUCCION (next build + next start). En
 * modo desarrollo Next compila cada ruta al primer acceso -- de 6 a 8 segundos
 * por pantalla en un equipo modesto -- y el recorrido completo llego a agotar
 * el proceso del servidor. Con el build previo las rutas ya estan compiladas:
 * la suite tarda una fraccion y deja de depender del tiempo de compilacion.
 *
 * Si ya hay un servidor escuchando en la URL objetivo se reutiliza, para poder
 * iterar contra "npm run dev" o aislar una corrida en otro puerto mediante
 * ENCLAVE_E2E_BASE_URL.
 */
export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 120_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"]],

  use: {
    baseURL,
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
    command: `npm run build && npx next start -p ${port}`,
    url: baseURL,
    reuseExistingServer: true,
    // El build inicial puede tardar varios minutos en un equipo modesto.
    timeout: 600_000,
    stdout: "ignore",
    stderr: "pipe",
  },
});
