<script setup lang="ts">
import { computed } from 'vue'

const { t, locale } = useI18n()
const route = useRoute()
const localePath = useLocalePath()

const slug = computed(() => {
  const raw = route.params.slug
  return Array.isArray(raw) ? raw.join('/') : String(raw ?? '')
})

const docPath = computed(() => `/docs/${slug.value}`)

async function loadNav() {
  return locale.value === 'en'
    ? await queryCollection('docs_en').order('order', 'ASC').all()
    : await queryCollection('docs_es').order('order', 'ASC').all()
}

async function loadDoc() {
  return locale.value === 'en'
    ? await queryCollection('docs_en').path(docPath.value).first()
    : await queryCollection('docs_es').path(docPath.value).first()
}

const { data: navData } = await useAsyncData(
  computed(() => `docs-nav-${locale.value}`),
  () => loadNav(),
  { watch: [locale] },
)

const { data: doc } = await useAsyncData(
  computed(() => `docs-page-${locale.value}-${docPath.value}`),
  () => loadDoc(),
  { watch: [locale, docPath] },
)

if (!doc.value) {
  throw createError({
    statusCode: 404,
    statusMessage: t('docs.notFoundTitle'),
    fatal: true,
  })
}

const nav = computed(() =>
  (navData.value ?? []).slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
)
const currentIndex = computed(() => nav.value.findIndex((item) => item.path === docPath.value))
const previousDoc = computed(() => {
  const index = currentIndex.value
  if (index <= 0) return null
  const item = nav.value[index - 1]
  return item ? { title: item.title, path: item.path } : null
})
const nextDoc = computed(() => {
  const index = currentIndex.value
  if (index < 0 || index >= nav.value.length - 1) return null
  const item = nav.value[index + 1]
  return item ? { title: item.title, path: item.path } : null
})
const tocLinks = computed(() => doc.value?.body?.toc?.links ?? [])

useSeoMeta({
  title: () => doc.value?.title ?? t('docs.seoTitle'),
  description: () => doc.value?.description ?? t('docs.seoDescription'),
  ogTitle: () => `${doc.value?.title ?? t('docs.seoTitle')} · Nuxt Notes`,
  ogDescription: () => doc.value?.description ?? t('docs.seoDescription'),
})

defineOgImage('NuxtNotes.takumi', {
  title: doc.value?.title ?? t('docs.title'),
  description: doc.value?.description ?? t('docs.seoDescription'),
})

useSchemaOrg([
  defineArticle({
    headline: doc.value?.title,
    description: doc.value?.description,
    inLanguage: locale.value,
  }),
  defineBreadcrumb({
    itemListElement: [
      { name: 'Nuxt Notes', item: localePath('/') },
      { name: t('docs.breadcrumb'), item: localePath('/docs') },
      { name: doc.value?.title, item: localePath(docPath.value) },
    ],
  }),
])
</script>

<template>
  <UContainer v-if="doc" class="py-8 sm:py-12">
    <div class="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside class="hidden lg:block">
        <div class="sticky top-24 space-y-4">
          <NuxtLink
            :to="localePath('/docs')"
            class="flex items-center gap-1.5 px-3 text-xs font-medium text-muted hover:text-primary"
          >
            <UIcon name="i-lucide-book-open" class="size-3.5" />
            {{ t('docs.breadcrumb') }}
          </NuxtLink>
          <DocsNav :items="nav" />
        </div>
      </aside>

      <div class="min-w-0">
        <div class="mb-6 lg:hidden">
          <NuxtLink
            :to="localePath('/docs')"
            class="mb-3 inline-flex items-center gap-1.5 text-sm text-muted hover:text-primary"
          >
            <UIcon name="i-lucide-arrow-left" class="size-4" />
            {{ t('docs.backToGuide') }}
          </NuxtLink>
          <DocsNav :items="nav" />
        </div>

        <UPageHeader
          :headline="t('docs.eyebrow')"
          :title="doc.title"
          :description="doc.description"
        />

        <div class="mt-8 grid gap-10 xl:grid-cols-[minmax(0,1fr)_200px]">
          <article class="min-w-0">
            <ContentRenderer :value="doc" />
          </article>

          <aside v-if="tocLinks.length" class="hidden xl:block">
            <div class="sticky top-24">
              <DocsToc :links="tocLinks" />
            </div>
          </aside>
        </div>

        <DocsPager class="mt-12" :previous="previousDoc" :next="nextDoc" />
      </div>
    </div>
  </UContainer>
</template>
