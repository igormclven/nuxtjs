---
title: Calidad y tests
description: Scripts, Biome, TypeScript estricto, Vitest y prueba manual de WebMCP.
order: 4
---

## Scripts disponibles

| Script | Qué hace |
| --- | --- |
| `pnpm dev` | Servidor de desarrollo en `http://localhost:3000` |
| `pnpm build` | Build de producción con Nitro v3 |
| `pnpm preview` | Sirve el build de producción |
| `pnpm lint` | Comprueba formato y lint con Biome |
| `pnpm lint:fix` | Aplica correcciones y formato de Biome |
| `pnpm typecheck` | TypeScript 6 estricto con `nuxt typecheck` (vue-tsc) |
| `pnpm test` | Ejecuta todos los proyectos de Vitest |
| `pnpm test:unit` | Solo tests de Node (esquemas y utilidades puras) |
| `pnpm test:nuxt` | Solo tests con entorno Nuxt (store, componentes, repositorio) |
| `pnpm check` | `lint` + `typecheck` + `test` |
| `pnpm verify` | `check` + `build` |

## Biome en lugar de ESLint + Prettier

La configuración vive en `biome.jsonc` e incluye soporte experimental para `.vue`:

```jsonc
{
  "html": {
    "experimentalFullSupportEnabled": true,
    "formatter": { "enabled": true }
  },
  "css": {
    "parser": { "tailwindDirectives": true }
  }
}
```

- `biome check .` revisa TypeScript, JSON, CSS y componentes Vue.
- El soporte de Biome para `.vue` aún es experimental; los errores de tipos y plantillas se cubren con `vue-tsc` en `pnpm typecheck`.
- Si necesitas reglas de Vue más completas, puedes añadir ESLint solo para `.vue` sin quitar Biome del resto.

## TypeScript y vue-tsc

El proyecto usa TypeScript 6.0 en modo estricto. TypeScript 7 todavía no es compatible con `vue-tsc`/Volar (`@volar/typescript` declara el peer `typescript <7`), así que se fija la última 6.x hasta que el ecosistema dé el salto.

## Tests con Vitest 5

`vitest.config.ts` define dos proyectos:

- **unit** (`environment: 'node'`): esquemas Zod, filtros, ordenación, estadísticas y seed. Importan desde `shared/` con rutas relativas y no necesitan Nuxt.
- **nuxt** (`defineVitestProject` de `@nuxt/test-utils/config`): repositorio en memoria, store Pinia con `$fetch` simulado, plugin de `localStorage` y componentes con `mountSuspended`.

Los tests del entorno Nuxt pueden usar auto-imports (`useNotesStore`, `mountSuspended`, `mockNuxtImport`) y viven en `test/nuxt/`. Los tests unitarios viven en `test/unit/`.

## Probar WebMCP

WebMCP está detrás de `experimental.webmcp: true` y requiere un navegador compatible y un agente:

1. Arranca `pnpm dev` y abre `http://localhost:3000`.
2. En Chrome, activa `chrome://flags/#enable-webmcp-testing` o inicia Chrome con `--enable-features=WebMCP`.
3. Instala una extensión de agente compatible, por ejemplo *Model Context Tool Inspector*.
4. Visita el resumen y la página de notas: las herramientas disponibles son `save_note` (formulario de crear/editar), `search_notes`, `get_notes_stats`, `toggle_note_completed` y la herramienta automática `navigate`.
5. En desarrollo, Nuxt escribe las herramientas detectadas en `.nuxt/webmcp/schema.json`; puedes usarlo con `webmcp-evals` para comprobar que un modelo elige bien las herramientas.

Todas las herramientas operan a través del store de Pinia, así que respetan el estado de `localStorage`. La acción de eliminar no se expone a los agentes de forma intencionada.

Para usar WebMCP en un dominio público necesitas registrar el origen en el origin trial de Chrome y añadir el token:

```bash
NUXT_PUBLIC_WEBMCP_ORIGIN_TRIAL_TOKEN=tu-token
```

El token se inyecta como meta `origin-trial` solo si la variable está definida en el momento del build. Sin soporte de WebMCP, la app funciona exactamente igual.

## Probar la PWA

El service worker solo se registra en producción:

```bash
pnpm build
pnpm preview
```

El service worker (`service-worker/sw.ts`) precachea assets y traducciones, sirve las páginas ya visitadas con `NetworkFirst` y cae a `/offline` cuando una navegación no está en caché y no hay red. Abre la URL de preview en Chrome, comprueba el manifest en DevTools → Application y prueba el modo offline. Para generar de nuevo los iconos a partir de `public/icon.svg`:

```bash
pnpm exec pwa-assets-generator --preset minimal-2023 public/icon.svg
```
