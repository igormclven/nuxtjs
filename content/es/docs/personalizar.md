---
title: Personalizar el starter
description: Renombra la app, recorta funcionalidades y cambia el mock por una base de datos real.
order: 3
---

Nuxt Notes está pensado como base reutilizable. Esta página resume los cambios más habituales para adaptarlo a tu proyecto.

## Cambiar el nombre y la marca

1. Cambia `Nuxt Notes` en `i18n/locales/es.json` y `en.json` (`app.name`, títulos SEO y textos de marca).
2. Ajusta `site.name`, `site.description` y el manifest de la PWA en `nuxt.config.ts`.
3. Cambia los colores en `app/app.config.ts`:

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

4. Sustituye el icono de `app/components/AppHeader.vue` y los archivos de `public/icons/` por los tuyos.

## Quitar la guía de ejemplo

Si no necesitas contenido Markdown:

1. Elimina `@nuxt/content` de `package.json` y de `modules` en `nuxt.config.ts`.
2. Borra `content/`, `content.config.ts`, `app/pages/docs/` y `app/components/docs/`.
3. Quita el enlace a la guía en `AppHeader.vue` y `AppFooter.vue`, y las claves `docs` de los idiomas.
4. Si quitas `@nuxtjs/seo`, elimina también `defineSitemapSchema` de `content.config.ts` (desaparece con el archivo).

## Quitar la PWA

Elimina `@vite-pwa/nuxt` (y las dependencias `workbox-*`) de `package.json`, quita el módulo de `modules`, borra el bloque `pwa` de `nuxt.config.ts`, la carpeta `service-worker/`, el componente `PwaPrompt.vue`, la página `offline.vue` y la ruta `'/offline'` de `routeRules`.

## Quitar WebMCP

Borra `experimental.webmcp` de `nuxt.config.ts`, las etiquetas `@tool` de `NoteForm.vue` y el composable `useNotesAgentTools.ts` (junto con sus llamadas en las páginas). La app seguirá funcionando igual en navegadores sin soporte.

## Sustituir el repositorio en memoria por una base de datos

La API depende de la interfaz `NotesRepository` de `server/utils/notes-repository.ts`:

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

Para conectar Drizzle con libSQL/Turso, por ejemplo:

1. Instala `drizzle-orm`, `@libsql/client` y `drizzle-kit`.
2. Crea `server/db/schema.ts` con una tabla `notes` equivalente a `Note`.
3. Implementa un `DrizzleNotesRepository` con la misma interfaz (métodos `async` o adapta la interfaz a promesas).
4. Exporta esa implementación como `notesRepository` y añade las variables de entorno `TURSO_DATABASE_URL` y `TURSO_AUTH_TOKEN` en `runtimeConfig`.

En el cliente, el store Pinia seguirá funcionando: cuando la API responda correctamente, `localStorage` actúa solo como caché de la demo. Si quieres que el servidor sea la única fuente de verdad, elimina el fallback local de `createNote`, `updateNote`, `deleteNote` y `resetDemo`, y quita el plugin de persistencia.

## Variables de entorno

Copia `.env.example` a `.env` y ajusta lo que necesites:

| Variable | Uso | Valor por defecto |
| --- | --- | --- |
| `NUXT_PUBLIC_SITE_URL` | URL pública para SEO, sitemap y OG images | `http://localhost:3000` |
| `NUXT_APP_SECRET` | Secreto para firmar las URLs de las OG images (mínimo 32 caracteres) | valor de desarrollo en `nuxt.config.ts` |
| `NUXT_PUBLIC_WEBMCP_ORIGIN_TRIAL_TOKEN` | Token opcional del origin trial de WebMCP | vacío |

`NUXT_PUBLIC_SITE_URL` se declara en `runtimeConfig.public.siteUrl` con un esquema Zod y `nuxt.config.ts` valida su formato al cargar la configuración: si no es una URL válida, `pnpm dev` o `pnpm build` fallan con un error claro.

## Recortar el dominio de notas

El ejemplo de notas vive repartido entre:

- `shared/schemas/note.ts`, `shared/utils/note-*.ts`
- `server/api/notes/`, `server/utils/notes-repository.ts`, `server/utils/api.ts`
- `app/stores/notes.ts`, `app/plugins/notes-persistence.client.ts`, `app/composables/useNoteFilters.ts`
- `app/components/notes/`, `app/pages/notas/` y los componentes de resumen `app/components/home/`

Conserva `app/components/AppHeader.vue`, `AppFooter.vue`, `LocaleSwitcher.vue`, `PwaPrompt.vue`, `app/layouts/default.vue`, `app/pages/docs/` y la configuración de `nuxt.config.ts` como base de tu nueva app.
