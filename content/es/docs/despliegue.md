---
title: Despliegue
description: Notas para Vercel y otros presets de Nitro, con los límites del mock en memoria.
order: 5
---

El proyecto no incluye configuración de despliegue porque está pensado para ejecutarse en local, pero el build de Nitro es compatible con Vercel y con cualquier preset de Nitro.

## Consideraciones sobre Nitro v3

Nuxt 4.7 permite usar Nitro v3 instalando la dependencia `nitro`. En el momento de escribir esta guía Nitro v3 es una release candidate: la propia documentación de Nuxt recomienda probarlo en una rama antes de llevarlo a producción.

En este starter:

- Los handlers propios usan `nuxt/server`, portable entre Nitro v2 y v3.
- `nitroLegacy` sigue activo para los módulos que aún no han migrado.
- Si algún módulo falla con Nitro v3, puedes volver temporalmente a Nitro v2 quitando `nitro` de `package.json`.

## Vercel

El preset de Vercel se detecta automáticamente al construir en esa plataforma. Para simularlo en local:

```bash
NITRO_PRESET=vercel pnpm build
```

Esto genera `.vercel/output` sin desplegar nada. En Vercel:

1. Importa el repositorio y usa Node 26 (el proyecto lo declara en `engines` y `.nvmrc`).
2. Define `NUXT_PUBLIC_SITE_URL` con el dominio público para que canonical, sitemap y OG images usen URLs absolutas.
3. Opcionalmente define `NUXT_PUBLIC_WEBMCP_ORIGIN_TRIAL_TOKEN` y un `NUXT_APP_SECRET` propio para firmar las URLs de las OG images.

Ten en cuenta tres límites de esta demo en un entorno serverless:

- **API en memoria**: cada instancia de función tiene su propio `Map`. Las notas creadas no se comparten entre instancias ni sobreviven arranques en frío. El navegador lo compensa con `localStorage` y el fallback local, pero no es una persistencia real.
- **Nuxt Content**: usa SQLite; en Vercel el módulo lo ubica en `/tmp` automáticamente. Si necesitas contenido dinámico o compartido, configura un conector gestionado.
- **OG images**: se generan en tiempo de ejecución con Takumi. Si el entorno no lo soporta, puedes cambiar de renderer o prerenderizar las páginas de la guía.

## Otros presets de Nitro

Puedes construir para Node, Cloudflare, Netlify, Deno o Docker cambiando el preset:

```bash
NITRO_PRESET=node-server pnpm build
NITRO_PRESET=cloudflare_pages pnpm build
```

Revisa la documentación de Nitro para cada plataforma y añade los bindings o almacenamiento que necesite tu caso.

## Checklist antes de publicar

- [ ] `pnpm verify` en verde.
- [ ] `NUXT_PUBLIC_SITE_URL` con el dominio final y `NUXT_APP_SECRET` con un secreto propio.
- [ ] Repositorio de notas sustituido por una base de datos real si vas a recibir datos de usuarios.
- [ ] Revisar si quieres mantener WebMCP y registrar el origin trial.
- [ ] Comprobar `sitemap.xml`, `robots.txt`, `manifest.webmanifest` y el service worker en el dominio final.
- [ ] Anonimizar o eliminar las notas de ejemplo.
