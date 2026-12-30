<script setup lang="ts">
import { computed } from 'vue'

const { t, locale } = useI18n()
const localePath = useLocalePath()

async function loadDocs() {
  return locale.value === 'en'
    ? await queryCollection('docs_en').order('order', 'ASC').all()
    : await queryCollection('docs_es').order('order', 'ASC').all()
}

const { data } = await useAsyncData(
  computed(() => `docs-index-${locale.value}`),
  () => loadDocs(),
  { watch: [locale] },
)

const docs = computed(() =>
  (data.value ?? []).slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
)
const intro = computed(() => docs.value.find((doc) => doc.path === '/docs') ?? null)
const pages = computed(() => docs.value.filter((doc) => doc.path !== '/docs'))

const title = computed(() => intro.value?.title ?? t('docs.title'))
const description = computed(() => intro.value?.description ?? t('docs.subtitle'))

useSeoMeta({
  title: () => t('docs.seoTitle'),
  description: () => t('docs.seoDescription'),
  ogTitle: () => `${t('docs.seoTitle')} · Nuxt Notes`,
  ogDescription: () => t('docs.seoDescription'),
})

defineOgImage('NuxtNotes.takumi', {
  title: title.value,
  description: description.value,
})

useSchemaOrg([
  defineWebPage({
    name: title.value,
    description: description.value,
  }),
  defineBreadcrumb({
    itemListElement: [
      { name: 'Nuxt Notes', item: localePath('/') },
      { name: t('docs.breadcrumb'), item: localePath('/docs') },
    ],
  }),
])
</script>

<template>
  <UContainer class="py-8 sm:py-12">
    <div class="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside class="hidden lg:block">
        <div class="sticky top-24 space-y-4">
          <DocsNav :items="docs" />
        </div>
      </aside>

      <div class="min-w-0 space-y-8">
        <div class="mb-2 lg:hidden">
          <DocsNav :items="docs" />
        </div>

        <UPageHeader :headline="t('docs.eyebrow')" :title="title" :description="description" />

        <div v-if="intro" class="max-w-3xl">
          <ContentRenderer :value="intro" />
        </div>

        <div v-if="pages.length" class="grid gap-4 sm:grid-cols-2">
          <UPageCard
            v-for="doc in pages"
            :key="doc.path"
            :to="localePath(doc.path)"
            :title="doc.title"
            :description="doc.description"
            icon="i-lucide-file-text"
            variant="subtle"
            class="transition-colors hover:border-primary/40"
          />
        </div>

        <UEmpty v-else icon="i-lucide-book-open" :description="t('docs.empty')" variant="naked" />
      </div>
    </div>
  </UContainer>
</template>
