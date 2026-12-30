---
title: Guía de Nuxt Notes
description: Todo lo que necesitas para entender, usar y personalizar este starter full-stack.
order: 1
---

Esta guía documenta **Nuxt Notes**, un starter full-stack construido con las versiones más recientes del ecosistema Nuxt: Nuxt 4.7, Nitro v3, Nuxt UI 4, Tailwind CSS 4, Pinia 4, Nuxt Content 3, Zod 4 y TypeScript 6 estricto.

La aplicación de ejemplo gestiona notas: puedes crear, editar, completar, filtrar y eliminar notas, ver estadísticas con gráficos y cambiar entre español e inglés. Todo el código está pensado para que puedas quedarte con la base y quitar el ejemplo sin dolor.

## Qué incluye

- **UI**: Nuxt UI 4 con Tailwind CSS 4, modo claro/oscuro y componentes accesibles.
- **Estado**: Pinia 4 con un store preparado para SSR y respaldo en `localStorage`.
- **API**: rutas de servidor en Nitro v3 con validación Zod y helpers portables de `nuxt/server`.
- **Contenido**: esta guía está escrita en Markdown y servida con Nuxt Content 3 en dos idiomas.
- **SEO**: metadatos, canonical, hreflang, `sitemap.xml`, `robots.txt`, JSON-LD y OG images dinámicas con Takumi.
- **PWA**: manifest, service worker, instalación y página offline.
- **i18n**: español (por defecto) e inglés con rutas localizadas.
- **WebMCP experimental**: acciones de la app expuestas a agentes del navegador.

## Por dónde empezar

1. **Arquitectura del starter**: cómo se conectan las capas y dónde vive cada cosa.
2. **Personalizar el starter**: renombrar la app, recortar módulos y sustituir el repositorio en memoria por una base de datos real.
3. **Calidad y tests**: scripts, Biome, TypeScript estricto, Vitest y cómo probar WebMCP.
4. **Despliegue**: notas para Vercel y otros presets de Nitro, con los límites del mock en memoria.

> La API usa un repositorio en memoria y el navegador guarda una copia en `localStorage`. Es una decisión deliberada para que la demo funcione sin base de datos; en producción deberías sustituirla por una persistencia real.
