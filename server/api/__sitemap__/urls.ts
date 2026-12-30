import { queryCollection } from '@nuxt/content/server'
import { defineSitemapEventHandler } from '#sitemap/server'

interface DocEntry {
  path: string
  order: number
}

export default defineSitemapEventHandler(async (event) => {
  const [esDocs, enDocs] = await Promise.all([
    queryCollection(event, 'docs_es').select('path', 'order').all() as Promise<DocEntry[]>,
    queryCollection(event, 'docs_en').select('path', 'order').all() as Promise<DocEntry[]>,
  ])

  const enByOrder = new Map(enDocs.map((doc) => [doc.order, doc]))

  return esDocs
    .filter((doc) => doc.path !== '/docs')
    .flatMap((esDoc) => {
      const enDoc = enByOrder.get(esDoc.order)
      if (!enDoc) return []

      const esLoc = esDoc.path
      const enLoc = `/en${enDoc.path}`
      const alternatives = [
        { hreflang: 'es-ES', href: esLoc },
        { hreflang: 'en-US', href: enLoc },
        { hreflang: 'x-default', href: esLoc },
      ]

      return [
        { loc: esLoc, _sitemap: 'es-ES', alternatives },
        { loc: enLoc, _sitemap: 'en-US', alternatives },
      ]
    })
})
