# Estado del producto

Fecha de verificación: 20 de agosto de 2026.

## CLIENT REVIEW READY

- Identidad ENCLAVE aplicada con logo público real, isotipo, variante blanca, favicon y tokens documentados.
- Home comercial, catálogo con filtros, tarjetas diferenciadas y ficha de programa completa.
- Login/registro con continuidad de marca y accesos de revisión.
- Dashboard orientado al siguiente paso, curso navegable, progreso y estados realistas.
- Ruta al Cargo 360, diagnóstico, IPC interno, recomendaciones y simulacro con resultados.
- Observatorio con publicación controlada, búsqueda, filtros, detalle, fuente, etiquetas y guardados.
- Justic-IA educativo con respuestas deterministas, contexto, loading, sugerencias y fuentes internas.
- Certificado ENCLAVE con código, QR, verificación pública e impresión desde navegador.
- Back office protegido para programas, expertos, Observatorio, preguntas, usuarios/matrículas y certificados.
- CRUD persistente con validación de servidor, publicación reversible y pruebas de autorización/persistencia.
- Seed reproducible, health check, QA responsive y colección final en `docs/screenshots/client-review/`.

## Corregido en la última revisión

Defectos encontrados al ejecutar la suite E2E, no visibles en una inspección
de pantallas:

- **Back office sin confirmación al editar.** Guardar un registro existente no
  mostraba ningún aviso y el botón podía quedarse en «Guardando…» aunque el
  dato ya estuviera escrito. Causa: `redirect()` dentro de una acción
  consumida con `useActionState`. La acción devuelve ahora estado propio.
- **Publicar/despublicar sin efecto visible.** La fila conservaba el estado
  anterior porque `revalidatePath` no refresca estas vistas `force-dynamic`
  con parámetros de búsqueda. Un administrador concluía que no había
  funcionado y volvía a pulsar, revirtiendo su propio cambio.
- **Trayectoria de marca contrastada.** El claim «más de 15 años de
  experiencia» se mantiene en Home y acceso porque procede del sitio público
  de ENCLAVE (enclaveasesorias.com), que declara «Más de 15 años en el mercado
  nos han permitido desarrollar un profundo conocimiento». Las áreas de
  práctica que lista la Home provienen de la misma fuente. Conviene que
  ENCLAVE confirme ambos datos antes de publicar.

## P1

- **Tildes inconsistentes en la interfaz.** El diploma, la marca y parte de la
  Home están correctamente acentuados, pero buena parte del chrome de la
  aplicación no lo está («Certificacion», «Cerrar sesion», «Pagina de
  verificacion»), igual que el contenido semilla. Son ~365 apariciones. Se
  intentó una corrección automática y se descartó: la regla depende del
  contexto («practica/práctica», «publica/pública» también son formas
  verbales) y una pasada ciega llegó a renombrar una propiedad de TypeScript.
  Requiere una revisión de textos deliberada, idealmente junto con el
  contenido definitivo que apruebe ENCLAVE. No afecta a ninguna función.

## P2

- El back office no tiene acción de eliminar: los registros se crean, editan y
  despublican, pero no se borran desde la interfaz. La prueba de CRUD limpia
  sus propios registros contra la base para no ensuciar la demo.
- La confirmación de guardado viaja por `?revision=` en la URL. Funciona y es
  verificable, pero es un rodeo a la semántica de refresco de RSC: conviene
  revisarlo si Next cambia ese comportamiento.
- Las pruebas E2E corren contra el build de producción porque en modo
  desarrollo cada ruta compila en 6-8 s en un equipo modesto y el servidor
  llegó a agotarse a mitad de la suite.
- Conectar y validar Moodle real en un entorno que lo provea; la entrega usa `LocalLmsProvider`.
- Conectar un proveedor de IA externo, evaluar calidad jurídica, cuotas, privacidad y manejo operativo de errores.
- Integrar una pasarela real con webhooks, conciliación, antifraude y políticas de reembolso.

## P3

- Migrar SQLite a base administrada y definir despliegue/observabilidad productivos.
- Hardening de seguridad, gestión empresarial de identidad y auditoría formal de accesibilidad/navegadores.
- Sustituir perfiles y contenido demostrativo por material académico aprobado por ENCLAVE.

Las integraciones P2/P3 no se presentan como terminadas y no bloquean la revisión del producto.
