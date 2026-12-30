---
title: Nuxt Notes guide
description: Everything you need to understand, use and customize this full-stack starter.
order: 1
---

This guide documents **Nuxt Notes**, a full-stack starter built with the latest versions of the Nuxt ecosystem: Nuxt 4.7, Nitro v3, Nuxt UI 4, Tailwind CSS 4, Pinia 4, Nuxt Content 3, Zod 4 and strict TypeScript 6.

The sample app manages notes: you can create, edit, complete, filter and delete notes, view stats and charts, and switch between Spanish and English. All the code is meant to be a base you can keep while removing the example with little effort.

## What is included

- **UI**: Nuxt UI 4 with Tailwind CSS 4, light/dark mode and accessible components.
- **State**: Pinia 4 with an SSR-ready store and a `localStorage` mirror.
- **API**: Nitro v3 server routes with Zod validation and portable `nuxt/server` helpers.
- **Content**: this guide is written in Markdown and served by Nuxt Content 3 in two languages.
- **SEO**: metadata, canonical, hreflang, `sitemap.xml`, `robots.txt`, JSON-LD and dynamic OG images with Takumi.
- **PWA**: manifest, service worker, install prompt and offline page.
- **i18n**: Spanish (default) and English with localized routes.
- **Experimental WebMCP**: app actions exposed to browser agents.

## Where to start

1. **Starter architecture**: how the layers connect and where everything lives.
2. **Customize the starter**: rename the app, remove modules and replace the in-memory repository with a real database.
3. **Quality and tests**: scripts, Biome, strict TypeScript, Vitest and how to test WebMCP.
4. **Deployment**: notes for Vercel and other Nitro presets, including the limits of the in-memory mock.

> The API uses an in-memory repository and the browser keeps a copy in `localStorage`. This is a deliberate choice so the demo works without a database; in production you should replace it with real persistence.
