const GUIDE_SLUG_PAIRS = [
  { es: 'arquitectura', en: 'architecture' },
  { es: 'personalizar', en: 'customize' },
  { es: 'calidad', en: 'quality' },
  { es: 'despliegue', en: 'deployment' },
] as const

/**
 * Localizes a route path, translating the guide slugs that differ between languages.
 * Falls back to the path provided by @nuxtjs/i18n for every other route.
 */
export function getLocalizedRoutePath(
  targetLocale: string,
  currentPath: string,
  fallback: string,
): string {
  const pathWithoutLocale = currentPath.startsWith('/en/') ? currentPath.slice(3) : currentPath

  if (!pathWithoutLocale.startsWith('/docs/')) {
    return fallback
  }

  const slug = pathWithoutLocale.slice('/docs/'.length)
  const pair = GUIDE_SLUG_PAIRS.find((item) => item.es === slug || item.en === slug)

  if (!pair) {
    return fallback
  }

  return targetLocale === 'en' ? `/en/docs/${pair.en}` : `/docs/${pair.es}`
}
