---
title: Deployment
description: Notes for Vercel and other Nitro presets, including the limits of the in-memory mock.
order: 5
---

The project does not include deployment configuration because it is meant to run locally, but the Nitro build works with Vercel and any Nitro preset.

## Nitro v3 considerations

Nuxt 4.7 lets you use Nitro v3 by installing the `nitro` dependency. At the time of writing Nitro v3 is a release candidate: Nuxt's own documentation recommends trying it on a branch before using it in production.

In this starter:

- Our handlers use `nuxt/server`, portable between Nitro v2 and v3.
- `nitroLegacy` stays enabled for modules that have not migrated yet.
- If a module fails with Nitro v3, you can temporarily go back to Nitro v2 by removing `nitro` from `package.json`.

## Vercel

The Vercel preset is detected automatically when building on that platform. To simulate it locally:

```bash
NITRO_PRESET=vercel pnpm build
```

This generates `.vercel/output` without deploying anything. On Vercel:

1. Import the repository and use Node 26 (the project declares it in `engines` and `.nvmrc`).
2. Set `NUXT_PUBLIC_SITE_URL` to the public domain so canonical, sitemap and OG images use absolute URLs.
3. Optionally set `NUXT_PUBLIC_WEBMCP_ORIGIN_TRIAL_TOKEN` and your own `NUXT_APP_SECRET` to sign OG image URLs.

Keep three limits of this demo in mind on serverless:

- **In-memory API**: each function instance has its own `Map`. Created notes are not shared across instances and do not survive cold starts. The browser compensates with `localStorage` and the local fallback, but this is not real persistence.
- **Nuxt Content**: it uses SQLite; on Vercel the module places it in `/tmp` automatically. If you need dynamic or shared content, configure a managed connector.
- **OG images**: they are rendered at runtime with Takumi. If the environment does not support it, switch renderers or prerender the guide pages.

## Other Nitro presets

You can build for Node, Cloudflare, Netlify, Deno or Docker by changing the preset:

```bash
NITRO_PRESET=node-server pnpm build
NITRO_PRESET=cloudflare_pages pnpm build
```

Check the Nitro documentation for each platform and add the bindings or storage your use case needs.

## Pre-launch checklist

- [ ] `pnpm verify` is green.
- [ ] `NUXT_PUBLIC_SITE_URL` points to the final domain and `NUXT_APP_SECRET` is a custom secret.
- [ ] The notes repository is replaced by a real database if you will store user data.
- [ ] Decide whether to keep WebMCP and register the origin trial.
- [ ] Check `sitemap.xml`, `robots.txt`, `manifest.webmanifest` and the service worker on the final domain.
- [ ] Remove or anonymize the sample notes.
