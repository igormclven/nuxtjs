import { describe, expect, it } from 'vitest'
import { getLocalizedRoutePath } from '../../app/utils/docs-locale'

describe('getLocalizedRoutePath', () => {
  it('maps guide slugs between Spanish and English', () => {
    expect(getLocalizedRoutePath('en', '/docs/arquitectura', '/en/docs/arquitectura')).toBe(
      '/en/docs/architecture',
    )
    expect(getLocalizedRoutePath('es', '/en/docs/architecture', '/docs/architecture')).toBe(
      '/docs/arquitectura',
    )
    expect(getLocalizedRoutePath('en', '/docs/despliegue', '/fallback')).toBe('/en/docs/deployment')
  })

  it('keeps the index and non-guide routes on the i18n fallback', () => {
    expect(getLocalizedRoutePath('en', '/docs', '/en/docs')).toBe('/en/docs')
    expect(getLocalizedRoutePath('en', '/notas', '/en/notas')).toBe('/en/notas')
    expect(getLocalizedRoutePath('es', '/en/notas/123', '/notas/123')).toBe('/notas/123')
  })
})
