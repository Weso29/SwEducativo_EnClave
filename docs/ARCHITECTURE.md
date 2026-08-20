# Arquitectura real del prototipo

## Aplicacion

ENCLAVE es una aplicacion unica en Next.js 15 con App Router, React 19 y TypeScript. Los grupos de rutas separan la experiencia publica, autenticacion, vistas mixtas y aplicacion privada sin convertirlas en servicios independientes:

- `src/app/(publico)`: Home, catalogo, producto y verificacion publica.
- `src/app/(auth)`: ingreso, registro y recuperacion.
- `src/app/(app)`: panel, curso, checkout, concursos, certificados, perfil y admin.
- `src/app/(mixto)`: Observatorio, Justic-IA y portada de Ruta al Cargo.

Las lecturas principales ocurren en Server Components. Las mutaciones usan Server Actions. Prisma accede a una base SQLite local (`prisma/dev.db`) con contenido cargado por `prisma/seed.ts`.

## Identidad y autorizacion

Las contrasenas se almacenan con `scrypt`. Una sesion aleatoria se persiste en la tabla `Session` y se entrega en una cookie `httpOnly`, `sameSite=lax`. Las rutas privadas requieren usuario y `/admin` requiere rol `admin`. Es suficiente para la demo local; no sustituye un proveedor de identidad ni un hardening productivo.

## Motor academico

La UI de curso depende de `LmsProvider`, no de consultas Moodle directas.

- `LocalLmsProvider` es el motor activo y funcional. Lee curso, secciones e items desde Prisma, registra finalizaciones, consolida progreso y matricula usuarios.
- `MoodleLmsProvider` es un esqueleto no operativo: tiene el cliente REST base, pero sus operaciones de dominio aun no estan mapeadas ni validadas.

Moodle integration pending - environment dependency. No hay instancia Moodle, Docker ni PHP disponibles en esta maquina. El directorio `moodle/` solo conserva un marcador; no contiene una instalacion.

## Comercio

La UI depende del contrato `PaymentProvider`. `DemoPaymentProvider` aprueba operaciones locales y no recibe ni almacena datos financieros reales. El flujo es POST/redirect/GET:

1. La accion crea o reutiliza una `Orden` unica por usuario y programa.
2. El proveedor demo devuelve aprobacion.
3. Se marca la orden como pagada y `LmsProvider` crea la matricula mediante upsert.
4. Se redirige a `/checkout/confirmacion/[referencia]`.
5. La confirmacion vuelve a leer la orden, comprueba propietario/estado y sobrevive recargas.

La restriccion unica de la base y los upserts evitan duplicar ordenes o matriculas por doble envio.

## Justic-IA

La UI depende de `AIProvider`.

- `DemoAIProvider` es el modo activo. Recupera fragmentos seed por coincidencia lexica, compone una respuesta determinista y muestra referencias internas.
- `AnthropicAIProvider` contiene una integracion opcional por HTTP, pero no esta activa ni validada sin `ANTHROPIC_API_KEY`.

El modo demo no consulta internet y advierte que el contenido es educativo, no asesoria juridica.

## Certificacion, concursos y Observatorio

Diagnosticos, simulacros, IPC, conversaciones, publicaciones, certificados y verificaciones viven en el mismo modelo Prisma. Los certificados tienen codigo unico y QR hacia `/verificar/[codigo]`. El seed aporta el contenido suficiente para que las vistas principales no aparezcan vacias.

## Limites deliberados

No existen microservicios, pagos reales, Moodle operativo, IA externa activa, colas, almacenamiento cloud ni infraestructura de produccion. Son integraciones posteriores; no forman parte de la demo verificada.
