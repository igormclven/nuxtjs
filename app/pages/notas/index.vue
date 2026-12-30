<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { Note, NoteFormPayload } from '#shared/schemas/note'

const { t } = useI18n()
const store = useNotesStore()
const toast = useToast()
const route = useRoute()
const router = useRouter()

await store.init()

useNotesAgentTools()

const { search, status, category, priority, sort, filteredNotes, hasActiveFilters, clearFilters } =
  useNoteFilters(() => store.notes)

useSeoMeta({
  title: () => t('notes.seoTitle'),
  description: () => t('notes.seoDescription'),
  robots: 'noindex, nofollow',
})

const createOpen = ref(false)
const creating = ref(false)
const deleteOpen = ref(false)
const deleting = ref(false)
const noteToDelete = ref<Note | null>(null)
const resetOpen = ref(false)
const resetting = ref(false)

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

function openCreate(): void {
  createOpen.value = true
}

async function handleCreate(payload: NoteFormPayload): Promise<void> {
  creating.value = true
  try {
    const note = await store.createNote(payload)
    toast.add({
      title: t('notes.toasts.created'),
      description: t('notes.toasts.createdDescription', { title: note.title }),
      color: 'success',
      icon: 'i-lucide-circle-check-big',
    })
    createOpen.value = false
  } catch {
    showError()
  } finally {
    creating.value = false
  }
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

async function handleReset(): Promise<void> {
  resetting.value = true
  try {
    await store.resetDemo()
    clearFilters()
    toast.add({
      title: t('notes.toasts.reset'),
      description: t('notes.toasts.resetDescription'),
      color: 'success',
      icon: 'i-lucide-rotate-ccw',
    })
    resetOpen.value = false
  } catch {
    showError()
  } finally {
    resetting.value = false
  }
}

onMounted(() => {
  if (route.query.new !== undefined) {
    createOpen.value = true
    void router.replace({ path: route.path, query: {} })
  }
})
</script>

<template>
  <UContainer class="py-8 sm:py-12">
    <UPageHeader :title="t('notes.title')" :description="t('notes.subtitle')">
      <template #links>
        <UButton icon="i-lucide-plus" color="primary" :label="t('notes.new')" @click="openCreate" />
        <UButton
          icon="i-lucide-rotate-ccw"
          color="neutral"
          variant="outline"
          :label="t('notes.reset.label')"
          @click="resetOpen = true"
        />
      </template>
    </UPageHeader>

    <div class="mt-8 space-y-5">
      <UAlert
        color="info"
        variant="subtle"
        icon="i-lucide-info"
        :description="t('notes.demoNotice')"
      />

      <UAlert
        v-if="store.error && !store.initialized"
        color="error"
        variant="subtle"
        icon="i-lucide-circle-alert"
        :title="t('notes.loadError')"
        :description="t('errors.unknown')"
      >
        <template #actions>
          <UButton
            color="error"
            variant="subtle"
            size="xs"
            :label="t('common.retry')"
            @click="store.init()"
          />
        </template>
      </UAlert>

      <NoteFilters
        v-model:search="search"
        v-model:status="status"
        v-model:category="category"
        v-model:priority="priority"
        v-model:sort="sort"
        :has-active-filters="hasActiveFilters"
        @clear="clearFilters"
      />

      <p class="text-sm text-muted">
        {{ t('notes.count', { shown: filteredNotes.length, total: store.notes.length }) }}
      </p>

      <div v-if="store.loading && !store.initialized" class="grid gap-4 md:grid-cols-2">
        <UCard v-for="index in 4" :key="index" :ui="{ body: 'space-y-3 p-5' }">
          <USkeleton class="h-5 w-2/3" />
          <USkeleton class="h-4 w-full" />
          <USkeleton class="h-4 w-4/5" />
          <div class="flex gap-2 pt-2">
            <USkeleton class="h-6 w-20 rounded-full" />
            <USkeleton class="h-6 w-16 rounded-full" />
          </div>
        </UCard>
      </div>

      <UEmpty
        v-else-if="filteredNotes.length === 0"
        :icon="store.notes.length === 0 ? 'i-lucide-notebook-pen' : 'i-lucide-search-x'"
        :title="store.notes.length === 0 ? t('notes.empty.noNotesTitle') : t('notes.empty.title')"
        :description="
          store.notes.length === 0
            ? t('notes.empty.noNotesDescription')
            : t('notes.empty.description')
        "
        variant="naked"
        class="py-10"
      >
        <template #actions>
          <UButton
            v-if="store.notes.length === 0"
            icon="i-lucide-plus"
            color="primary"
            :label="t('notes.new')"
            @click="openCreate"
          />
          <UButton
            v-else
            icon="i-lucide-filter-x"
            color="neutral"
            variant="outline"
            :label="t('notes.clearFilters')"
            @click="clearFilters"
          />
        </template>
      </UEmpty>

      <div v-else class="grid gap-4 md:grid-cols-2">
        <NoteCard
          v-for="note in filteredNotes"
          :key="note.id"
          :note="note"
          @toggle="handleToggle"
          @delete="askDelete"
        />
      </div>
    </div>

    <UModal
      v-model:open="createOpen"
      :title="t('notes.form.createTitle')"
      :description="t('notes.form.createDescription')"
      :dismissible="!creating"
    >
      <template #body>
        <NoteForm
          v-if="createOpen"
          mode="create"
          :loading="creating"
          @submit="handleCreate"
          @cancel="createOpen = false"
        />
      </template>
    </UModal>

    <ConfirmModal
      v-model:open="deleteOpen"
      :title="t('notes.delete.title')"
      :description="deleteDescription"
      :confirm-label="t('notes.delete.confirm')"
      :loading="deleting"
      color="error"
      @confirm="handleDelete"
    />

    <ConfirmModal
      v-model:open="resetOpen"
      :title="t('notes.reset.title')"
      :description="t('notes.reset.description')"
      :confirm-label="t('notes.reset.confirm')"
      :loading="resetting"
      color="warning"
      @confirm="handleReset"
    />
  </UContainer>
</template>
