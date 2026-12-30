# Nuxt Notes

Starter full-stack con **Nuxt 4.7** y **Nitro v3** para gestionar notas, pensado como base reutilizable para tu próximo proyecto. Incluye una app de ejemplo completa (CRUD de notas, resumen con gráficos y guía bilingüe) y está organizado para que puedas quitar el ejemplo sin esfuerzo.

## Stack

| Pieza | Versión | Uso |
| --- | --- | --- |
| [Nuxt](https://nuxt.com) | 4.7.1 | Framework full-stack |
| [Nitro](https://nitro.build) | 3.0.26122300 | Servidor y API (opt-in con la dependencia `nitro`) |
| Vue / Vue Router | 3.5.48 / 5.7.7 | Interfaz y rutas |
| [Nuxt UI](https://ui.nuxt.com) + Tailwind CSS | 4.13.3 + 4.3.5 | Componentes accesibles, modo claro/oscuro, iconos y fuentes |
| [Pinia](https://pinia.vuejs.org) | 4.1.1 | Estado de notas + espejo en `localStorage` |
| [Nuxt Content](https://content.nuxt.com) | 3.17.1 | Guía bilingüe en Markdown |
| [@nuxtjs/i18n](https://i18n.nuxtjs.org) | 10.8.0 | Español (por defecto) e inglés |
| [@nuxtjs/seo](https://nuxtseo.com) | 6.2.1 | Sitemap, robots, OG images, schema.org y site config |
| [@vite-pwa/nuxt](https://vite-pwa-org.netlify.app) | 2.0.5 | PWA instalable con offline |
| [Zod](https://zod.dev) | 4.6.7 | Validación compartida cliente/servidor y `runtimeConfig` |
| TypeScript | 6.0.3 | Tipado estricto (`vue-tsc` 3.4.5) |
| [Vitest](https://vitest.dev) + `@nuxt/test-utils` | 5.1.2 + 4.5.0 | Tests unitarios y de entorno Nuxt |
| [Biome](https://biomejs.dev) | 2.6.12 | Lint y formato (incluye soporte experimental de `.vue`) |

> **Nota sobre versiones**: TypeScript 7 aún no es compatible con `vue-tsc`/Volar (`@volar/typescript` exige `typescript <7`), por lo que se fija TypeScript 6.0.3. **Nitro v3 es una release candidate**: Nuxt lo califica como experimental y recomienda probarlo en una rama antes de producción. El código propio usa la superficie portable `nuxt/server`, así que funciona igual con Nitro v2 (quitando la dependencia `nitro`).

## Requisitos

- Node.js **26 LTS** (ver `.nvmrc` y `engines` en `package.json`)
- pnpm **12** (`packageManager` en `package.json`)

```bash
pnpm install
pnpm dev
```

La app queda en http://localhost:3000.

## Scripts

| Script | Qué hace |
| --- | --- |
| `pnpm dev` | Servidor de desarrollo |
| `pnpm build` | Build de producción con Nitro v3 |
| `pnpm preview` | Sirve el build de producción |
| `pnpm lint` | Comprueba lint y formato con Biome |
| `pnpm lint:fix` | Aplica correcciones y formato de Biome |
| `pnpm format` | Formatea con Biome |
| `pnpm typecheck` | TypeScript estricto con `nuxt typecheck` |
| `pnpm test` | Ejecuta todos los tests de Vitest |
| `pnpm test:unit` | Tests de Node (esquemas y utilidades puras) |
| `pnpm test:nuxt` | Tests con entorno Nuxt (repositorio, store y componentes) |
| `pnpm test:watch` | Vitest en modo watch |
| `pnpm check` | `lint` + `typecheck` + `test` |
| `pnpm verify` | `check` + `build` |

## Funcionalidades

- **Notas CRUD**: crear, editar, completar, filtrar, ordenar, eliminar y restaurar la demo.
- **Resumen**: KPIs y tres gráficos con `UChart` (`@tanstack/charts`), renderizados en SSR y actualizados al instante.
- **Render híbrido**: `/` y `/docs/**` en SSR; `/notas/**` en cliente (`routeRules` con `ssr: false`) para que `localStorage` sea la fuente de verdad.
- **Guía bilingüe** (`/docs` y `/en/docs`) escrita en Markdown con Nuxt Content, navegación, TOC y páginas anterior/siguiente.
- **i18n** español (por defecto) e inglés con `prefix_except_default`, detección en la raíz y español como fallback.
- **SEO**: `sitemap_index.xml` con alternates por idioma, `robots.txt`, canonical, hreflang, JSON-LD, `llms.txt` y OG images dinámicas con Takumi.
- **PWA**: manifest, iconos, service worker propio con Workbox (precache, caché de páginas y fallback `/offline`), aviso de actualización, botón de instalación y aviso offline.
- **WebMCP experimental**: herramientas `save_note`, `search_notes`, `get_notes_stats` y `toggle_note_completed` para agentes del navegador.
- **Calidad**: Biome, TypeScript estricto y 54 tests con Vitest (esquemas, utilidades, repositorio, store, componente).

## Estructura

```text
nuxtjs/
├─ app/
│  ├─ app.vue / app.config.ts / error.vue
│  ├─ assets/css/main.css
│  ├─ components/           # AppHeader, AppFooter, PwaPrompt, notas, docs, resumen y OG image
│  ├─ composables/          # filtros de notas y herramientas WebMCP
│  ├─ layouts/default.vue
│  ├─ pages/                # /, /notas, /notas/[id], /docs, /docs/[...slug], /offline
│  ├─ plugins/              # hidratación de localStorage
│  ├─ stores/notes.ts
│  └─ utils/                # formato de fechas y errores de API
├─ server/
│  ├─ api/notes/            # endpoints REST de notas
│  ├─ api/__sitemap__/urls.ts
│  └─ utils/                # repositorio en memoria y helpers HTTP
├─ shared/
│  ├─ schemas/note.ts       # Zod: entidad, crear, actualizar, consultar
│  └─ utils/                # entidad, seed, filtros, orden y estadísticas
├─ content/{es,en}/docs/    # guía bilingüe en Markdown
├─ i18n/locales/            # es.json y en.json
├─ test/{unit,nuxt}/
├─ public/                  # iconos, favicon y manifest estático
├─ service-worker/sw.ts     # service worker propio (Workbox)
├─ content.config.ts
├─ nuxt.config.ts
├─ biome.jsonc
├─ vitest.config.ts
└─ tsconfig.json
```

## Cómo funciona el estado

1. `app/stores/notes.ts` es el centro de la interfaz. En SSR, `init()` carga `GET /api/notes`; en cliente, `hydrateFromStorage()` lee el snapshot `nuxt-notes:v1` de `localStorage`.
2. Las mutaciones llaman a la API (`POST`, `PATCH`, `DELETE`, `POST /api/notes/reset`) y actualizan el snapshot local.
3. Si la API no responde o devuelve `404` porque la memoria efímera se reinició, la mutación se aplica en local con las mismas funciones puras de `shared/utils`. Los errores de validación `400` no se ocultan.
4. La API usa un `Map` en memoria con 9 notas semilla (`shared/utils/note-seed.ts`) y expone la interfaz `NotesRepository` para sustituirlo por una base de datos real.

> **Límite importante**: la API en memoria no comparte estado entre instancias serverless ni sobrevive arranques en frío. En Vercel, cada navegador conserva sus notas en `localStorage`; no es una persistencia multiusuario. Para datos reales, cambia `InMemoryNotesRepository` por Drizzle + libSQL/Postgres. La guía (`/docs/personalizar`) tiene los pasos.

### API

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/api/notes` | Lista con `q`, `status`, `category`, `priority`, `sort` |
| `POST` | `/api/notes` | Crea una nota (`201`) |
| `GET` | `/api/notes/:id` | Obtiene una nota (`404` con `data.code = NOTE_NOT_FOUND`) |
| `PATCH` | `/api/notes/:id` | Actualización parcial |
| `DELETE` | `/api/notes/:id` | Elimina una nota (`204`) |
| `GET` | `/api/notes/stats` | Estadísticas agregadas |
| `POST` | `/api/notes/reset` | Restaura las notas de ejemplo |

Los handlers usan `defineHandler`, `readValidatedBody`, `getValidatedQuery`, `getRouterParam`, `createError` y `setResponseStatus` de `nuxt/server`, compatibles con Nitro v2 y v3.

## Variables de entorno

Copia `.env.example` a `.env`:

| Variable | Uso | Valor por defecto |
| --- | --- | --- |
| `NUXT_PUBLIC_SITE_URL` | URL pública para canonical, sitemap y OG images | `http://localhost:3000` |
| `NUXT_APP_SECRET` | Secreto para firmar las URLs de OG images (mínimo 32 caracteres) | valor de desarrollo en `nuxt.config.ts` |
| `NUXT_PUBLIC_WEBMCP_ORIGIN_TRIAL_TOKEN` | Token opcional del origin trial de WebMCP (se inyecta como meta `origin-trial`) | vacío |

`runtimeConfig.public.siteUrl` se declara con un esquema Zod (tipo, valor por defecto y override con `NUXT_PUBLIC_SITE_URL`) y `nuxt.config.ts` valida el formato de la URL al cargar la configuración: si no es válida, `pnpm dev`/`pnpm build` fallan con un error claro. En producción define tu propio `NUXT_APP_SECRET`.

## PWA

El service worker solo se registra en el build de producción:

```bash
pnpm build
pnpm preview
```

El service worker (`service-worker/sw.ts`, estrategia `buildSW` de `@vite-pwa/nuxt`) precachea los assets y las traducciones, sirve las páginas visitadas con `NetworkFirst` y muestra `/offline` cuando no hay red. Comprueba en DevTools → Application el manifest, el service worker y el modo offline. Los iconos de `public/` se generaron con `@vite-pwa/assets-generator` a partir de `public/icon.svg`:

```bash
pnpm exec pwa-assets-generator --preset minimal-2023 public/icon.svg
```

## WebMCP (experimental)

Está activado con `experimental.webmcp: true`. Las herramientas disponibles son:

- `save_note`: herramienta de formulario (crear o editar nota).
- `search_notes`: búsqueda con filtros (solo lectura).
- `get_notes_stats`: resumen numérico (solo lectura).
- `toggle_note_completed`: completa o reabre una nota.
- `navigate`: herramienta automática de Nuxt para moverse entre páginas.

Eliminar notas no se expone a los agentes. Para probarlo:

1. Arranca `pnpm dev` y abre http://localhost:3000.
2. En Chrome activa `chrome://flags/#enable-webmcp-testing` (o inicia con `--enable-features=WebMCP`).
3. Instala una extensión de agente compatible, como *Model Context Tool Inspector*.
4. Visita `/` y `/notas`; en desarrollo las herramientas detectadas se escriben en `.nuxt/webmcp/schema.json`.

Sin soporte de WebMCP la app se comporta exactamente igual. Para un dominio público necesitas registrar el origen en el origin trial de Chrome y definir `NUXT_PUBLIC_WEBMCP_ORIGIN_TRIAL_TOKEN` en el build.

## SEO y OG images

- `/sitemap.xml` redirige a `/sitemap_index.xml`, con un sitemap por idioma y alternates correctos para la guía.
- `/robots.txt` bloquea `/notas` y `/en/notas`; esas rutas también responden con `robots: false`.
- `/_og/...` genera las OG images en runtime con Takumi y URLs firmadas.
- `useSeoMeta`, `useLocaleHead`, `defineOgImage` y `useSchemaOrg` están aplicados en las páginas públicas.

## Despliegue

No hay configuración de despliegue incluida, pero el build es compatible con Vercel y otros presets de Nitro. Para simular Vercel en local:

```bash
NITRO_PRESET=vercel pnpm build
```

En Vercel: Node 26, `NUXT_PUBLIC_SITE_URL` con el dominio público y un `NUXT_APP_SECRET` propio. Revisa `/docs/despliegue` para los límites del mock en memoria y Nuxt Content.

## Quitar el ejemplo

La guía (`/docs/personalizar` y `/en/docs/customize`) explica cómo renombrar la app, quitar Content/PWA/WebMCP y sustituir el repositorio en memoria por una base de datos. En resumen:

- Mantén `app/layouts/default.vue`, `AppHeader.vue`, `AppFooter.vue`, `LocaleSwitcher.vue`, `PwaPrompt.vue`, `app/pages/docs/` y la configuración base de `nuxt.config.ts`.
- Elimina `shared/schemas/note.ts`, `shared/utils/note-*.ts`, `server/api/notes/`, `server/utils/notes-repository.ts`, `server/utils/api.ts`, `app/stores/notes.ts`, `app/plugins/notes-persistence.client.ts`, `app/composables/useNoteFilters.ts`, `app/components/notes/`, `app/components/home/`, `app/pages/notas/` y el contenido de ejemplo.

## Tests y calidad

```bash
pnpm check
```

- **Biome**: `biome.jsonc` con soporte experimental de `.vue` (`html.experimentalFullSupportEnabled`) y directivas de Tailwind 4. Excluye `content/` y `public/`.
- **TypeScript**: `nuxt typecheck` con referencias de proyecto de Nuxt 4 y modo estricto.
- **Vitest**: proyectos `unit` (Node) y `nuxt` (`defineVitestProject`). Cubre esquemas Zod, filtros/orden, estadísticas, seed, entidades, repositorio en memoria, store Pinia con `localStorage` y fallback local, y el componente `NoteCard`.

Los detalles de cada decisión están en la guía integrada: `/docs` (español) y `/en/docs` (inglés).
