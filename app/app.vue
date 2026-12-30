<script setup lang="ts">
useHead({
  titleTemplate: (title) => (title ? `${title} · Nuxt Notes` : 'Nuxt Notes'),
})

const head = useLocaleHead()

useHead({
  htmlAttrs: {
    lang: () => head.value.htmlAttrs.lang,
    dir: () => head.value.htmlAttrs.dir,
  },
  link: () => head.value.link,
  meta: () => head.value.meta,
})

useHead({
  link: [
    { rel: 'icon', href: '/favicon.ico', sizes: 'any' },
    { rel: 'icon', type: 'image/svg+xml', href: '/icon.svg' },
    { rel: 'apple-touch-icon', href: '/apple-touch-icon-180x180.png' },
  ],
})

useSeoMeta({
  ogSiteName: 'Nuxt Notes',
  ogType: 'website',
})
</script>

<template>
  <UApp>
    <NuxtRouteAnnouncer />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
