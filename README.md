# ENCLAVE Formacion

Prototipo funcional LegalTech-EdTech de ENCLAVE. Integra cuatro motores en una experiencia continua: Formacion, Ruta al Cargo 360, Observatorio Juridico y Justic-IA.

## Requisitos

- Node.js 20 o superior y npm.
- No requiere Docker, PHP, Moodle, pasarela ni API de IA para la demo local.

## Instalacion y arranque

```powershell
Copy-Item .env.example .env
npm install
npm run db:reset
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). `db:reset` sincroniza SQLite, elimina los datos locales anteriores y carga nuevamente el contenido demo.

Para probar el build de produccion:

```powershell
npm run build
npm run start
```

## Credenciales demo

| Rol | Usuario | Contrasena |
| --- | --- | --- |
| Estudiante | `estudiante@enclave.co` | `Enclave2026` |
| Administrador | `admin@enclave.co` | `Enclave2026` |

## URLs principales

- Portal y catalogo: `/`, `/programas`
- Acceso: `/ingresar`, `/registro`
- Experiencia estudiante: `/panel`, `/mis-programas`, `/curso/fundamentos-ia-derecho`
- Concursos: `/ruta-al-cargo`, `/simulacro`
- Conocimiento: `/justic-ia`, `/observatorio`
- Certificados: `/certificados`, `/verificar/ENC-2026-A7F3D9`
- Administración de contenido y operación: `/admin`
- Salud: `/api/salud`

## Pruebas

La primera vez, instale el navegador de Playwright:

```powershell
npx playwright install chromium
```

Luego ejecute:

```powershell
npm run typecheck
npm test
npm run test:e2e
npm run build
```

El journey comercial principal puede ejecutarse de forma aislada y repetida:

```powershell
npx playwright test tests/e2e/journey.spec.ts
```

Las capturas finales para cliente se guardan en `docs/screenshots/client-review/`; el QA general se genera en `docs/screenshots/` mediante `npm run qa:visual`. No hay script de lint configurado en este prototipo; TypeScript, Vitest, Playwright y el build son las barreras automatizadas actuales.

## Integraciones

- Pagos: `DemoPaymentProvider`; persiste orden y matricula, pero no mueve dinero.
- IA: `DemoAIProvider`; responde desde contenido seed y muestra fuentes internas. El adaptador Anthropic es opcional y no se usa sin credenciales.
- LMS: `LocalLmsProvider`. La interfaz `LmsProvider` existe y `MoodleLmsProvider` implementa su contrato, pero Moodle real no esta conectado: este equipo no tiene Docker ni PHP disponibles. Ver `docs/ARCHITECTURE.md`.

Consulte [docs/DEMO.md](docs/DEMO.md), [docs/PROTOTYPE_STATUS.md](docs/PROTOTYPE_STATUS.md), [docs/BRANDING.md](docs/BRANDING.md) y [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
