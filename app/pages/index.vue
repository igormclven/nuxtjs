<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Note } from '#shared/schemas/note'
import { sortNotes } from '#shared/utils/note-query'

const { t, locale } = useI18n()
const store = useNotesStore()
const toast = useToast()
const localePath = useLocalePath()

await useAsyncData('home-notes', async () => {
  await store.init()
  return true
})

useNotesAgentTools()

useSeoMeta({
  title: () => t('home.seoTitle'),
  description: () => t('home.seoDescription'),
  ogTitle: () => `${t('home.seoTitle')} · Nuxt Notes`,
  ogDescription: () => t('home.seoDescription'),
})

defineOgImage('NuxtNotes.takumi', {
  title: t('home.title'),
  description: t('home.subtitle'),
})

useSchemaOrg([
  defineWebSite({
    name: 'Nuxt Notes',
    description: t('app.description'),
    inLanguage: locale.value,
  }),
  defineWebPage({
    name: t('home.title'),
    description: t('home.seoDescription'),
  }),
])

const heroLinks = computed(() => [
  {
    label: t('home.ctaPrimary'),
    to: { path: localePath('/notas'), query: { new: '1' } },
    icon: 'i-lucide-plus',
    size: 'lg' as const,
  },
  {
    label: t('home.ctaSecondary'),
    to: localePath('/docs'),
    icon: 'i-lucide-book-open',
    color: 'neutral' as const,
    variant: 'outline' as const,
    size: 'lg' as const,
  },
])

const recentNotes = computed(() => sortNotes(store.notes, 'recent').slice(0, 4))

const stack = computed(() => [
  { label: t('home.stack.ui'), icon: 'i-lucide-palette' },
  { label: t('home.stack.state'), icon: 'i-lucide-database' },
  { label: t('home.stack.content'), icon: 'i-lucide-file-text' },
  { label: t('home.stack.seo'), icon: 'i-lucide-search-check' },
  { label: t('home.stack.pwa'), icon: 'i-lucide-smartphone' },
  { label: t('home.stack.agent'), icon: 'i-lucide-bot' },
])

const deleteOpen = ref(false)
const deleting = ref(false)
const noteToDelete = ref<Note | null>(null)

const deleteDescription = computed(() =>
  noteToDelete.value ? t('notes.delete.description', { title: noteToDelete.value.title }) : '',
)

function showError(): void {
  toast.add({
    title: t('notes.toasts.errorTitle'),
    description: t('notes.toasts.errorDescription'),
    color: 'error',
    icon: 'i-lucide-circle-alert',
  })
}

async function handleToggle(id: string): Promise<void> {
  try {
    const updated = await store.toggleCompleted(id)
    toast.add({
      title: updated.completed
        ? t('notes.toasts.completed', { title: updated.title })
        : t('notes.toasts.reopened', { title: updated.title }),
      color: updated.completed ? 'success' : 'neutral',
      icon: updated.completed ? 'i-lucide-circle-check-big' : 'i-lucide-circle',
    })
  } catch {
    showError()
  }
}

function askDelete(note: Note): void {
  noteToDelete.value = note
  deleteOpen.value = true
}

async function handleDelete(): Promise<void> {
  if (!noteToDelete.value) return
  const note = noteToDelete.value
  deleting.value = true
  try {
    await store.deleteNote(note.id)
    toast.add({
      title: t('notes.toasts.deleted'),
      description: t('notes.toasts.deletedDescription', { title: note.title }),
      color: 'success',
      icon: 'i-lucide-trash-2',
    })
    deleteOpen.value = false
    noteToDelete.value = null
  } catch {
    showError()
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <UPage>
    <UPageHero
      :headline="t('home.eyebrow')"
      :title="t('home.title')"
      :description="t('home.subtitle')"
      :links="heroLinks"
    />

    <UPageSection :ui="{ container: 'pt-0 lg:pt-0' }">
      <UAlert
        v-if="store.error && !store.initialized"
        class="mb-4"
        color="warning"
        variant="subtle"
        icon="i-lucide-wifi-off"
        :title="t('notes.loadError')"
        :description="t('errors.unknown')"
      />
      <HomeStats :stats="store.stats" />
    </UPageSection>

    <UPageSection :ui="{ container: 'pt-0 lg:pt-0' }">
      <HomeCharts :stats="store.stats" />
    </UPageSection>

    <UPageSection :title="t('home.recent.title')" :ui="{ container: 'pt-0 lg:pt-0' }">
      <div v-if="recentNotes.length > 0" class="grid gap-4 md:grid-cols-2">
        <NoteCard
          v-for="note in recentNotes"
          :key="note.id"
          :note="note"
          @toggle="handleToggle"
          @delete="askDelete"
        />
      </div>
      <UEmpty
        v-else
        icon="i-lucide-notebook-pen"
        :title="t('notes.empty.noNotesTitle')"
        :description="t('notes.empty.noNotesDescription')"
        variant="naked"
        class="py-8"
      >
        <template #actions>
          <UButton
            :to="{ path: localePath('/notas'), query: { new: '1' } }"
            icon="i-lucide-plus"
            color="primary"
            :label="t('home.ctaPrimary')"
          />
        </template>
      </UEmpty>

      <div class="mt-6">
        <UButton
          :to="localePath('/notas')"
          color="neutral"
          variant="outline"
          trailing-icon="i-lucide-arrow-right"
          :label="t('home.recent.viewAll')"
        />
      </div>
    </UPageSection>

    <UPageSection
      :title="t('home.stack.title')"
      :description="t('home.stack.subtitle')"
      :ui="{ container: 'pt-0 lg:pt-0' }"
    >
      <UPageGrid>
        <UPageCard
          v-for="item in stack"
          :key="item.label"
          :icon="item.icon"
          :title="item.label"
          variant="subtle"
          :ui="{ title: 'text-base font-semibold' }"
        />
      </UPageGrid>
    </UPageSection>
  </UPage>

  <ConfirmModal
    v-model:open="deleteOpen"
    :title="t('notes.delete.title')"
    :description="deleteDescription"
    :confirm-label="t('notes.delete.confirm')"
    :loading="deleting"
    color="error"
    @confirm="handleDelete"
  />
</template>
