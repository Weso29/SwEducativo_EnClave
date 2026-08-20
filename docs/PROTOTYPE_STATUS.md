# Estado del prototipo

Fecha de verificacion: 20 de agosto de 2026.

## DONE

- Home comercial, catalogo con filtros y ficha de producto.
- Registro, login, logout, sesiones persistidas y perfil.
- Checkout demo idempotente, orden persistida, confirmacion recargable y matricula.
- Dashboard, Mis programas y curso navegable con 4 secciones y 10 modulos.
- Lecciones, video, lectura, actividad, cuestionario, progreso y certificado automatico.
- Ruta al Cargo, diagnostico balanceado, IPC, recomendaciones y simulacro con resultados.
- Justic-IA demo con recuperacion determinista y fuentes internas.
- Observatorio con 10 publicaciones, busqueda, filtros, detalle y guardados.
- Certificado con identificador, QR y ruta publica de verificacion.
- Administracion minima, estados globales y `/api/salud`.
- Seed idempotente: 7 programas, 35 preguntas, 10 publicaciones y datos de actividad.
- Journey E2E completo, QA responsive y pruebas unitarias.

## P1 pendiente

Ninguno conocido para la demo local.

## P2/P3

- P2: completar y validar el adaptador Moodle en un entorno con Moodle disponible.
- P2: validar proveedor de IA externo y manejo operativo de cuotas/errores antes de habilitarlo.
- P2: integrar una pasarela real con webhooks, conciliacion y politicas de reembolso.
- P3: migrar SQLite a una base administrada y agregar observabilidad/despliegue productivo.
- P3: hardening de seguridad, accesibilidad auditada y cobertura de navegadores antes de produccion.

## Integraciones externas pendientes

- **Moodle:** no conectado. Moodle integration pending - environment dependency. En esta maquina no existen Docker, Docker Compose ni PHP; la demo usa `LocalLmsProvider`.
- **Pagos reales:** no conectados. `DemoPaymentProvider` no realiza cargos.
- **IA real:** no activa. La configuracion por defecto usa `DemoAIProvider`; el adaptador Anthropic requiere credenciales y validacion externa.

Estas deudas no bloquean la vertical funcional ni deben presentarse como integraciones terminadas.
