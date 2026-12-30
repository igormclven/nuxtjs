---
title: Customize the starter
description: Rename the app, trim features and swap the mock for a real database.
order: 3
---

Nuxt Notes is designed as a reusable base. This page summarizes the most common changes to adapt it to your project.

## Change the name and brand

1. Replace `Nuxt Notes` in `i18n/locales/es.json` and `en.json` (`app.name`, SEO titles and brand copy).
2. Adjust `site.name`, `site.description` and the PWA manifest in `nuxt.config.ts`.
3. Change the colors in `app/app.config.ts`:

```ts
export default defineAppConfig({
  ui: {
    colors: {
      primary: 'emerald',
      neutral: 'zinc',
    },
  },
})
```

4. Replace the icon in `app/components/AppHeader.vue` and the files in `public/icons/` with your own.

## Remove the sample guide

If you do not need Markdown content:

1. Remove `@nuxt/content` from `package.json` and from `modules` in `nuxt.config.ts`.
2. Delete `content/`, `content.config.ts`, `app/pages/docs/` and `app/components/docs/`.
3. Remove the guide link in `AppHeader.vue` and `AppFooter.vue`, and the `docs` keys from the locale files.
4. If you also remove `@nuxtjs/seo`, drop `defineSitemapSchema` from `content.config.ts` (it goes away with the file).

## Remove the PWA

Remove `@vite-pwa/nuxt` (and the `workbox-*` dependencies) from `package.json`, drop the module from `modules`, delete the `pwa` block in `nuxt.config.ts`, the `service-worker/` folder, the `PwaPrompt.vue` component, the `offline.vue` page and the `'/offline'` route rule.

## Remove WebMCP

Delete `experimental.webmcp` from `nuxt.config.ts`, the `@tool` JSDoc tags from `NoteForm.vue` and the `useNotesAgentTools.ts` composable (together with its calls on the pages). The app keeps working the same in browsers without support.

## Replace the in-memory repository with a database

The API depends on the `NotesRepository` interface in `server/utils/notes-repository.ts`:

```ts
export interface NotesRepository {
  list(query?: NoteQuery): Note[]
  get(id: string): Note | undefined
  create(input: NoteCreateInput): Note
  update(id: string, input: NoteUpdateInput): Note | undefined
  remove(id: string): boolean
  reset(): Note[]
}
```

To connect Drizzle with libSQL/Turso, for example:

1. Install `drizzle-orm`, `@libsql/client` and `drizzle-kit`.
2. Create `server/db/schema.ts` with a `notes` table matching `Note`.
3. Implement a `DrizzleNotesRepository` with the same interface (make the methods `async` or adapt the interface to promises).
4. Export that implementation as `notesRepository` and add `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` to `runtimeConfig`.

On the client, the Pinia store keeps working: when the API responds successfully, `localStorage` is only a demo cache. If you want the server to be the only source of truth, remove the local fallback from `createNote`, `updateNote`, `deleteNote` and `resetDemo`, and remove the persistence plugin.

## Environment variables

Copy `.env.example` to `.env` and adjust what you need:

| Variable | Purpose | Default |
| --- | --- | --- |
| `NUXT_PUBLIC_SITE_URL` | Public URL for SEO, sitemap and OG images | `http://localhost:3000` |
| `NUXT_APP_SECRET` | Secret used to sign OG image URLs (at least 32 characters) | development value in `nuxt.config.ts` |
| `NUXT_PUBLIC_WEBMCP_ORIGIN_TRIAL_TOKEN` | Optional WebMCP origin trial token | empty |

`NUXT_PUBLIC_SITE_URL` is declared in `runtimeConfig.public.siteUrl` with a Zod schema and `nuxt.config.ts` validates its format while loading the config: if it is not a valid URL, `pnpm dev` or `pnpm build` fail with a clear error.

## Trim the notes domain

The notes example is spread across:

- `shared/schemas/note.ts`, `shared/utils/note-*.ts`
- `server/api/notes/`, `server/utils/notes-repository.ts`, `server/utils/api.ts`
- `app/stores/notes.ts`, `app/plugins/notes-persistence.client.ts`, `app/composables/useNoteFilters.ts`
- `app/components/notes/`, `app/pages/notas/` and the overview components in `app/components/home/`

Keep `app/components/AppHeader.vue`, `AppFooter.vue`, `LocaleSwitcher.vue`, `PwaPrompt.vue`, `app/layouts/default.vue`, `app/pages/docs/` and the `nuxt.config.ts` setup as the base for your new app.
