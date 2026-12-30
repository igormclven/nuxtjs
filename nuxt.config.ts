import { z } from 'zod'

const rawSiteUrl = process.env.NUXT_PUBLIC_SITE_URL || 'http://localhost:3000'
const parsedSiteUrl = z.url().safeParse(rawSiteUrl)
if (!parsedSiteUrl.success) {
  throw new Error(`NUXT_PUBLIC_SITE_URL must be a valid URL (received: ${rawSiteUrl})`)
}
const siteUrl = parsedSiteUrl.data
const webmcpOriginTrialToken = process.env.NUXT_PUBLIC_WEBMCP_ORIGIN_TRIAL_TOKEN

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-12-29',
  devtools: { enabled: true },

  modules: [
    '@pinia/nuxt',
    '@nuxt/ui',
    '@nuxt/content',
    '@nuxtjs/i18n',
    '@nuxtjs/seo',
    '@vite-pwa/nuxt',
  ],

  css: ['~/assets/css/main.css'],

  components: [{ path: '~/components', pathPrefix: false }],

  runtimeConfig: {
    appSecret: process.env.NUXT_APP_SECRET || 'nuxt-notes-og-image-dev-secret-change-me',
    public: {
      siteUrl: z.string().url().default(siteUrl),
    },
  },

  routeRules: {
    '/notas': { ssr: false, robots: false },
    '/notas/**': { ssr: false, robots: false },
    '/en/notas': { ssr: false, robots: false },
    '/en/notas/**': { ssr: false, robots: false },
    '/offline': { prerender: true, robots: false },
  },

  experimental: {
    payloadExtraction: false,
    webmcp: true,
  },

  app: {
    head: {
      meta: webmcpOriginTrialToken
        ? [{ 'http-equiv': 'origin-trial', content: webmcpOriginTrialToken }]
        : [],
    },
  },

  typescript: {
    strict: true,
  },

  i18n: {
    baseUrl: siteUrl,
    defaultLocale: 'es',
    strategy: 'prefix_except_default',
    langDir: 'locales',
    locales: [
      { code: 'es', name: 'Español', language: 'es-ES', file: 'es.json' },
      { code: 'en', name: 'English', language: 'en-US', file: 'en.json' },
    ],
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'nuxt-notes-locale',
      redirectOn: 'root',
      fallbackLocale: 'es',
    },
  },

  seo: {
    automaticTwitterTags: false,
  },

  robots: {
    allow: '/',
    disallow: ['/notas', '/en/notas'],
  },

  sitemap: {
    sources: ['/api/__sitemap__/urls'],
  },

  site: {
    url: siteUrl,
    name: 'Nuxt Notes',
    description:
      'Starter full-stack con Nuxt 4: notas, Pinia, Nuxt UI, Content, SEO, PWA, i18n y WebMCP.',
    defaultLocale: 'es',
  },

  pwa: {
    registerType: 'prompt',
    strategies: 'buildSW',
    client: {
      installPrompt: 'nuxt-notes-install-dismissed',
    },
    manifest: {
      name: 'Nuxt Notes',
      short_name: 'Nuxt Notes',
      description: 'Starter full-stack con Nuxt 4 para gestionar notas.',
      lang: 'es',
      dir: 'ltr',
      display: 'standalone',
      start_url: '/?source=pwa',
      scope: '/',
      theme_color: '#00dc82',
      background_color: '#0f172a',
      categories: ['productivity', 'utilities'],
      icons: [
        { src: '/pwa-64x64.png', sizes: '64x64', type: 'image/png' },
        { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
        { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
        {
          src: '/maskable-icon-512x512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable',
        },
      ],
    },
    buildSW: {
      swSrc: 'service-worker/sw.ts',
      globPatterns: ['**/*.{js,css,html,png,svg,ico,json}'],
    },
  },
})
