# Identidad ENCLAVE Formación

Esta interfaz usa la identidad pública de ENCLAVE como base y la extiende a un producto educativo digital. No replica el sitio institucional ni sustituye un manual de marca formal.

## Origen de los activos

Consultados el 20 de agosto de 2026 en [enclaveasesorias.com](https://www.enclaveasesorias.com/):

- Logo principal: `https://www.enclaveasesorias.com/wp-content/uploads/2025/10/Logo-ENC.png`
- Isotipo: `https://www.enclaveasesorias.com/wp-content/uploads/2025/10/Logo-ENC-Abreviado.png`
- Logo blanco: `https://www.enclaveasesorias.com/wp-content/uploads/2025/10/LOGO-ENCLAVE-BLANCO-TRANSPARENTE.png`
- Copias locales: `public/marca/`

Los artes se conservan sin alterar sus proporciones. “Formación” se compone como denominación secundaria fuera del logo oficial.

## Sistema visual identificado

| Rol | Valor | Uso |
|---|---:|---|
| Primario | `#004A61` | Verde petróleo del CSS y logo institucional |
| Secundario | `#1C3E72` | Profundidad en tramas oscuras |
| Acento | `#B58C5A` | CTA, distinción y certificación |
| Texto oscuro | `#030611` | Títulos y contraste principal |
| Texto de cuerpo | `#525762` | Lectura prolongada |
| Peligro | `#851F23` | Error y alertas críticas |

La tipografía pública combina **Marcellus** en títulos y **Roboto** en cuerpo. Los tokens usan esas familias como primera opción y mantienen Georgia/Segoe UI como alternativas locales para que el build no dependa de una red externa.

Botones: acento dorado, texto blanco, radio contenido y jerarquía sobria. Las superficies del producto agregan bordes ligeros, sombras cortas y fondos de verde petróleo para diferenciar la plataforma educativa del WordPress institucional.

## Tokens y sustitución

- Colores, tipografía, radios y sombras: `src/app/globals.css` (`@theme`).
- Tratamiento único de logo: `src/components/marca/Logo.tsx`.
- Metadatos y color del navegador: `src/app/layout.tsx`.
- Favicon: `src/app/icon.png`.

Para reemplazar la identidad, cambie primero los archivos de `public/marca/` conservando proporciones, después los tokens `marca`/`acento`, y finalmente el componente de logo. Las pantallas no dibujan versiones independientes del logotipo.
