---
title: Starter architecture
description: Folder structure, data flow, portable API and hybrid rendering explained.
order: 2
---

Nuxt Notes separates three clear layers: the interface in `app/`, the API in `server/` and the code shared by both in `shared/`.

## Folder structure

```text
nuxtjs/
├─ app/
│  ├─ app.vue                 # UApp + NuxtLayout + NuxtPage
│  ├─ app.config.ts           # Nuxt UI theme
│  ├─ error.vue               # custom error page
│  ├─ assets/css/main.css     # Tailwind CSS 4 + Nuxt UI
│  ├─ components/             # UI, notes, docs, charts and OG image
│  ├─ composables/            # filters, stats and WebMCP tools
│  ├─ layouts/default.vue     # header, main, footer and PWA prompts
│  ├─ pages/                  # routes (overview, notes and guide)
│  ├─ plugins/                # localStorage hydration
│  ├─ stores/notes.ts         # Pinia notes store
│  └─ utils/                  # date formatting and API errors
├─ server/
│  ├─ api/notes/              # notes REST endpoints
│  └─ utils/                  # in-memory repository and HTTP helpers
├─ shared/
│  ├─ schemas/note.ts         # shared Zod schemas and types
│  └─ utils/                  # entity, seed, filters and stats
├─ content/{es,en}/docs/      # bilingual Markdown guide
├─ i18n/locales/              # es.json and en.json messages
├─ service-worker/sw.ts       # custom service worker (Workbox)
├─ test/{unit,nuxt}/          # Vitest tests
├─ content.config.ts          # Nuxt Content collections
└─ nuxt.config.ts             # modules, routeRules and runtimeConfig
```

## Data flow

The Pinia store (`app/stores/notes.ts`) is the center of the interface:

1. On the **server**, `init()` requests `GET /api/notes` and fills the store for SSR.
2. On the **client**, the `notes-persistence.client.ts` plugin reads the `localStorage` snapshot after mount and overlays it on the API data.
3. Mutations (`createNote`, `updateNote`, `toggleCompleted`, `deleteNote`, `resetDemo`) call the API and update the local snapshot.
4. If the API is unavailable or returns `404` because the ephemeral memory restarted, the mutation is applied locally using the same pure functions from `shared/utils`. This keeps the demo working on serverless too.

## API with Nitro v3 and `nuxt/server`

The API lives in `server/api/notes/`:

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/api/notes` | List with validated filters and sorting |
| `POST` | `/api/notes` | Create a note (`201`) |
| `GET` | `/api/notes/:id` | Get a note or `404` |
| `PATCH` | `/api/notes/:id` | Partial update |
| `DELETE` | `/api/notes/:id` | Delete a note (`204`) |
| `GET` | `/api/notes/stats` | Aggregated stats |
| `POST` | `/api/notes/reset` | Restore the sample notes |

Handlers use the portable `nuxt/server` surface (`defineHandler`, `readValidatedBody`, `getValidatedQuery`, `getRouterParam`, `createError`, `setResponseStatus`) instead of h3 v1 auto-imports. That code works with both Nitro v2 and Nitro v3, and is ready for Nuxt 5.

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

`readValidatedBody` and `getValidatedQuery` accept any Standard Schema (Zod 4 included) and respond `400` with the issues when input is invalid.

## Shared validation

`shared/schemas/note.ts` is the single source of truth for the entity, creation, update and query schemas. The UI reuses the same factories with translated messages:

- `createNoteFormSchema(messages)` for `UForm` on the client.
- `noteCreateSchema`, `noteUpdateSchema` and `noteQuerySchema` for the API.

The pure helpers in `shared/utils/` (entity creation, update, seed, filters and stats) are used on both server and client, and are tested separately.

## Hybrid rendering

- `/` and `/docs/**` are **SSR** for SEO and to demonstrate `useAsyncData` with real data.
- `/notas` and `/notas/**` use `routeRules` with `ssr: false` (including `/en/notas/**`). The browser is the source of truth through `localStorage`, which avoids a false `404` when the in-memory API moves to another instance.

The SSR overview is hydrated with API data and, right after mount, the plugin overlays the local snapshot if present. Charts and KPIs react to the change.

## Nuxt modules

`nuxt.config.ts` registers `@pinia/nuxt`, `@nuxt/ui`, `@nuxt/content`, `@nuxtjs/i18n`, `@nuxtjs/seo` and `@vite-pwa/nuxt`. The `nitro` dependency enables Nitro v3 on Nuxt 4.7.

- `@nuxt/ui` automatically registers icons, fonts and color mode.
- `@nuxtjs/i18n` uses `prefix_except_default` with Spanish as the default locale.
- `@nuxtjs/seo` bundles sitemap, robots, OG image, schema.org, site config and SEO utilities.
- `@vite-pwa/nuxt` uses the `buildSW` strategy with `service-worker/sw.ts`: precache, `NetworkFirst` for navigations and `/offline` fallback.
- `runtimeConfig.public.siteUrl` is declared with a Zod schema (type, default and env override) and its format is validated in `nuxt.config.ts`.

> Nitro v3 is still a release candidate. Our own code avoids Nitro v2-specific APIs, but some modules still rely on the `nitroLegacy` compatibility layer.
