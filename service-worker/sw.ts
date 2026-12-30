/// <reference lib="webworker" />
import { clientsClaim } from 'workbox-core'
import { ExpirationPlugin } from 'workbox-expiration'
import {
  cleanupOutdatedCaches,
  createHandlerBoundToURL,
  precacheAndRoute,
} from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'
import { NetworkFirst } from 'workbox-strategies'

declare let self: ServiceWorkerGlobalScope

clientsClaim()
cleanupOutdatedCaches()

precacheAndRoute(self.__WB_MANIFEST)

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    void self.skipWaiting()
  }
})

const offlineFallback = createHandlerBoundToURL('/offline')

const pageStrategy = new NetworkFirst({
  cacheName: 'nuxt-notes-pages',
  networkTimeoutSeconds: 3,
  plugins: [
    new ExpirationPlugin({
      maxEntries: 40,
      maxAgeSeconds: 60 * 60 * 24 * 7,
    }),
  ],
})

registerRoute(
  new NavigationRoute(
    async (params) => {
      try {
        return await pageStrategy.handle(params)
      } catch {
        return offlineFallback(params)
      }
    },
    {
      denylist: [
        /^\/api\//,
        /^\/_nuxt\//,
        /^\/_og\//,
        /^\/__og-image__\//,
        /^\/__nuxt_content\//,
        /^\/__nuxt_devtools__\//,
      ],
    },
  ),
)
