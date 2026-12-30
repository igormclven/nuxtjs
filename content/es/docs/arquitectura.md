---
title: Arquitectura del starter
description: Estructura de carpetas, flujo de datos, API portable y render híbrido explicados.
order: 2
---

Nuxt Notes separa tres capas claras: la interfaz en `app/`, la API en `server/` y el código compartido entre ambos en `shared/`.

## Estructura de carpetas

```text
nuxtjs/
├─ app/
│  ├─ app.vue                 # UApp + NuxtLayout + NuxtPage
│  ├─ app.config.ts           # tema de Nuxt UI
│  ├─ error.vue               # página de error personalizada
│  ├─ assets/css/main.css     # Tailwind CSS 4 + Nuxt UI
│  ├─ components/             # UI, notas, guía, gráficos y OG image
│  ├─ composables/            # filtros, estadísticas y herramientas WebMCP
│  ├─ layouts/default.vue     # header, main, footer y avisos PWA
│  ├─ pages/                  # rutas (resumen, notas y guía)
│  ├─ plugins/                # hidratación de localStorage
│  ├─ stores/notes.ts         # store Pinia de notas
│  └─ utils/                  # formato de fechas y errores de API
├─ server/
│  ├─ api/notes/              # endpoints REST de notas
│  └─ utils/                  # repositorio en memoria y helpers HTTP
├─ shared/
│  ├─ schemas/note.ts         # esquemas Zod y tipos compartidos
│  └─ utils/                  # entidad, seed, filtros y estadísticas
├─ content/{es,en}/docs/      # guía bilingüe en Markdown
├─ i18n/locales/              # mensajes es.json y en.json
├─ service-worker/sw.ts       # service worker propio (Workbox)
├─ test/{unit,nuxt}/          # tests con Vitest
├─ content.config.ts          # colecciones de Nuxt Content
└─ nuxt.config.ts             # módulos, routeRules y runtimeConfig
```

## Flujo de datos

El store de Pinia (`app/stores/notes.ts`) es el punto central de la interfaz:

1. En el **servidor**, `init()` pide `GET /api/notes` y rellena el store para el render SSR.
2. En el **cliente**, el plugin `notes-persistence.client.ts` lee el snapshot de `localStorage` tras el montaje y lo superpone a los datos de la API.
3. Las mutaciones (`createNote`, `updateNote`, `toggleCompleted`, `deleteNote`, `resetDemo`) llaman a la API y actualizan el snapshot local.
4. Si la API no está disponible o responde `404` porque la memoria efímera se reinició, la mutación se aplica en local con las mismas funciones puras de `shared/utils`. Así la demo funciona incluso en serverless o sin conexión.

## API con Nitro v3 y `nuxt/server`

La API vive en `server/api/notes/`:

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/api/notes` | Lista con filtros y orden validados |
| `POST` | `/api/notes` | Crea una nota (`201`) |
| `GET` | `/api/notes/:id` | Obtiene una nota o `404` |
| `PATCH` | `/api/notes/:id` | Actualización parcial |
| `DELETE` | `/api/notes/:id` | Elimina una nota (`204`) |
| `GET` | `/api/notes/stats` | Estadísticas agregadas |
| `POST` | `/api/notes/reset` | Restaura las notas de ejemplo |

Los handlers usan la superficie portable `nuxt/server` (`defineHandler`, `readValidatedBody`, `getValidatedQuery`, `getRouterParam`, `createError`, `setResponseStatus`) en lugar de auto-imports de h3 v1. Ese código funciona igual con Nitro v2 y con Nitro v3, y está preparado para Nuxt 5.

```ts
// server/api/notes/index.post.ts
import { defineHandler, readValidatedBody, setResponseStatus } from 'nuxt/server'
import { noteCreateSchema } from '../../../shared/schemas/note'
import { notesRepository } from '../../utils/notes-repository'

export default defineHandler(async (event) => {
  const input = await readValidatedBody(event, noteCreateSchema)
  const note = notesRepository.create(input)
  setResponseStatus(event, 201)
  return note
})
```

`readValidatedBody` y `getValidatedQuery` aceptan cualquier Standard Schema (Zod 4 incluido) y responden `400` con los issues si la entrada no es válida.

## Validación compartida

`shared/schemas/note.ts` define una única fuente de verdad para la entidad, la creación, la actualización y las consultas. La UI reutiliza las mismas fábricas con mensajes traducidos:

- `createNoteFormSchema(messages)` para `UForm` en el cliente.
- `noteCreateSchema`, `noteUpdateSchema` y `noteQuerySchema` para la API.

Las utilidades puras de `shared/utils/` (creación de entidades, actualización, seed, filtros y estadísticas) se usan tanto en servidor como en cliente, y se testean por separado.

## Render híbrido

- `/` y `/docs/**` se renderizan en **SSR** para SEO y para demostrar `useAsyncData` con datos reales.
- `/notas` y `/notas/**` usan `routeRules` con `ssr: false` (también en `/en/notas/**`). Así el navegador es la fuente de verdad con `localStorage` y se evita un `404` falso cuando la API en memoria cambia de instancia.

El resumen SSR se hidrata con los datos de la API y, justo después del montaje, el plugin superpone el snapshot local si existe. Los gráficos y KPIs reaccionan al cambio.

## Módulos de Nuxt

`nuxt.config.ts` registra `@pinia/nuxt`, `@nuxt/ui`, `@nuxt/content`, `@nuxtjs/i18n`, `@nuxtjs/seo` y `@vite-pwa/nuxt`. La dependencia `nitro` activa Nitro v3 en Nuxt 4.7.

- `@nuxt/ui` registra automáticamente iconos, fuentes y modo de color.
- `@nuxtjs/i18n` usa `prefix_except_default` con español como idioma por defecto.
- `@nuxtjs/seo` agrupa sitemap, robots, OG image, schema.org, site config y utilidades SEO.
- `@vite-pwa/nuxt` usa la estrategia `buildSW` con `service-worker/sw.ts`: precache, `NetworkFirst` para navegaciones y fallback `/offline`.
- `runtimeConfig.public.siteUrl` se declara con un esquema Zod (tipo, default y override por entorno) y su formato se valida en `nuxt.config.ts`.

> Nitro v3 es todavía una release candidate. El código propio evita APIs específicas de Nitro v2, pero algunos módulos siguen usando la capa de compatibilidad `nitroLegacy`.
