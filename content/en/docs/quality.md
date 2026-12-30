---
title: Quality and tests
description: Scripts, Biome, strict TypeScript, Vitest and manual WebMCP testing.
order: 4
---

## Available scripts

| Script | What it does |
| --- | --- |
| `pnpm dev` | Dev server on `http://localhost:3000` |
| `pnpm build` | Production build with Nitro v3 |
| `pnpm preview` | Serve the production build |
| `pnpm lint` | Check formatting and lint with Biome |
| `pnpm lint:fix` | Apply Biome fixes and formatting |
| `pnpm typecheck` | Strict TypeScript 6 with `nuxt typecheck` (vue-tsc) |
| `pnpm test` | Run every Vitest project |
| `pnpm test:unit` | Node tests only (schemas and pure helpers) |
| `pnpm test:nuxt` | Nuxt environment tests only (store, components, repository) |
| `pnpm check` | `lint` + `typecheck` + `test` |
| `pnpm verify` | `check` + `build` |

## Biome instead of ESLint + Prettier

Configuration lives in `biome.jsonc` and enables experimental `.vue` support:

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

- `biome check .` inspects TypeScript, JSON, CSS and Vue components.
- Biome's Vue support is still experimental; template and type errors are covered by `vue-tsc` in `pnpm typecheck`.
- If you need more complete Vue rules, you can add ESLint for `.vue` only while keeping Biome for everything else.

## TypeScript and vue-tsc

The project uses TypeScript 6.0 in strict mode. TypeScript 7 is not compatible with `vue-tsc`/Volar yet (`@volar/typescript` declares the `typescript <7` peer), so the latest 6.x is pinned until the ecosystem catches up.

## Tests with Vitest 5

`vitest.config.ts` defines two projects:

- **unit** (`environment: 'node'`): Zod schemas, filters, sorting, stats and seed. They import from `shared/` through relative paths and do not need Nuxt.
- **nuxt** (`defineVitestProject` from `@nuxt/test-utils/config`): in-memory repository, Pinia store with a mocked `$fetch`, the `localStorage` plugin and components with `mountSuspended`.

Tests in the Nuxt environment can use auto-imports (`useNotesStore`, `mountSuspended`, `mockNuxtImport`) and live in `test/nuxt/`. Unit tests live in `test/unit/`.

## Test WebMCP

WebMCP is behind `experimental.webmcp: true` and needs a compatible browser and an agent:

1. Run `pnpm dev` and open `http://localhost:3000`.
2. In Chrome, enable `chrome://flags/#enable-webmcp-testing` or start Chrome with `--enable-features=WebMCP`.
3. Install a compatible agent extension, such as *Model Context Tool Inspector*.
4. Visit the overview and notes pages: the available tools are `save_note` (create/edit form), `search_notes`, `get_notes_stats`, `toggle_note_completed` and the automatic `navigate` tool.
5. In development, Nuxt writes the detected tools to `.nuxt/webmcp/schema.json`; you can use it with `webmcp-evals` to check that a model picks the right tools.

All tools operate through the Pinia store, so they respect the `localStorage` state. Deleting a note is intentionally not exposed to agents.

To use WebMCP on a public domain you need to register the origin for Chrome's origin trial and add the token:

```bash
NUXT_PUBLIC_WEBMCP_ORIGIN_TRIAL_TOKEN=your-token
```

The token is injected as an `origin-trial` meta tag only if the variable is defined at build time. Without WebMCP support, the app behaves exactly the same.

## Test the PWA

The service worker only registers in production:

```bash
pnpm build
pnpm preview
```

The service worker (`service-worker/sw.ts`) precaches assets and translations, serves already visited pages with `NetworkFirst`, and falls back to `/offline` when a navigation is not cached and there is no network. Open the preview URL in Chrome, check the manifest in DevTools → Application and try offline mode. To regenerate the icons from `public/icon.svg`:

```bash
pnpm exec pwa-assets-generator --preset minimal-2023 public/icon.svg
```
