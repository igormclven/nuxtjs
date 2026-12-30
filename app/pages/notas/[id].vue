<script setup lang="ts">
import { computed, ref } from 'vue'
import type { NoteFormPayload } from '#shared/schemas/note'

const { t, locale } = useI18n()
const store = useNotesStore()
const toast = useToast()
const route = useRoute()
const router = useRouter()
const localePath = useLocalePath()

await store.init()

useNotesAgentTools()

const noteId = computed(() => {
  const raw = route.params.id
  return Array.isArray(raw) ? (raw[0] ?? '') : (raw ?? '')
})

const note = computed(() => store.notes.find((item) => item.id === noteId.value) ?? null)

const saving = ref(false)
const deleteOpen = ref(false)
const deleting = ref(false)

useSeoMeta({
  title: () => note.value?.title ?? t('notes.detail.notFoundTitle'),
  description: () => t('notes.seoDescription'),
  robots: 'noindex, nofollow',
})

const deleteDescription = computed(() =>
  note.value ? t('notes.delete.description', { title: note.value.title }) : '',
)

function showError(): void {
  toast.add({
    title: t('notes.toasts.errorTitle'),
    description: t('notes.toasts.errorDescription'),
    color: 'error',
    icon: 'i-lucide-circle-alert',
  })
}

function goBack(): void {
  void router.push(localePath('/notas'))
}

async function handleSubmit(payload: NoteFormPayload): Promise<void> {
  if (!note.value) return
  saving.value = true
  try {
    const updated = await store.updateNote(note.value.id, payload)
    toast.add({
      title: t('notes.toasts.updated'),
      description: t('notes.toasts.updatedDescription', { title: updated.title }),
      color: 'success',
      icon: 'i-lucide-circle-check-big',
    })
  } catch {
    showError()
  } finally {
    saving.value = false
  }
}

async function handleDelete(): Promise<void> {
  if (!note.value) return
  const current = note.value
  deleting.value = true
  try {
    await store.deleteNote(current.id)
    toast.add({
      title: t('notes.toasts.deleted'),
      description: t('notes.toasts.deletedDescription', { title: current.title }),
      color: 'success',
      icon: 'i-lucide-trash-2',
    })
    deleteOpen.value = false
    await router.push(localePath('/notas'))
  } catch {
    showError()
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <UContainer class="max-w-4xl py-8 sm:py-12">
    <UButton
      :to="localePath('/notas')"
      icon="i-lucide-arrow-left"
      color="neutral"
      variant="link"
      :label="t('notes.detail.back')"
      class="mb-4 px-0"
    />

    <div v-if="store.loading && !store.initialized" class="space-y-4">
      <USkeleton class="h-9 w-2/3" />
      <USkeleton class="h-5 w-1/2" />
      <UCard :ui="{ body: 'space-y-4 p-6' }">
        <USkeleton class="h-10 w-full" />
        <USkeleton class="h-28 w-full" />
        <div class="grid gap-4 sm:grid-cols-2">
          <USkeleton class="h-10 w-full" />
          <USkeleton class="h-10 w-full" />
        </div>
      </UCard>
    </div>

    <UAlert
      v-else-if="store.error && !store.initialized"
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

    <template v-else-if="note">
      <header class="space-y-4">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <h1 class="text-2xl font-bold text-highlighted sm:text-3xl">
            {{ note.title }}
          </h1>
          <UBadge
            :label="note.completed ? t('notes.card.completed') : t('notes.card.pending')"
            :color="note.completed ? 'success' : 'warning'"
            variant="subtle"
            size="md"
            :icon="note.completed ? 'i-lucide-circle-check-big' : 'i-lucide-clock'"
          />
        </div>

        <div class="flex flex-wrap items-center gap-1.5">
          <UBadge
            :label="t(`notes.categories.${note.category}`)"
            color="neutral"
            variant="outline"
            size="sm"
          />
          <NotePriorityBadge :priority="note.priority" />
        </div>

        <dl
          class="grid gap-3 rounded-lg border border-default bg-elevated/30 p-4 text-sm sm:grid-cols-3"
        >
          <div class="space-y-0.5">
            <dt class="text-xs uppercase tracking-wide text-dimmed">
              {{ t('notes.detail.created') }}
            </dt>
            <dd class="text-muted">{{ formatDateTime(note.createdAt, locale) }}</dd>
          </div>
          <div class="space-y-0.5">
            <dt class="text-xs uppercase tracking-wide text-dimmed">
              {{ t('notes.detail.updated') }}
            </dt>
            <dd class="text-muted">{{ formatDateTime(note.updatedAt, locale) }}</dd>
          </div>
          <div class="space-y-0.5">
            <dt class="text-xs uppercase tracking-wide text-dimmed">
              {{ t('notes.detail.completedAt') }}
            </dt>
            <dd class="text-muted">
              {{ note.completedAt ? formatDateTime(note.completedAt, locale) : '—' }}
            </dd>
          </div>
        </dl>
      </header>

      <UCard class="mt-6" :ui="{ body: 'p-4 sm:p-6' }">
        <template #header>
          <h2 class="font-semibold text-highlighted">{{ t('notes.form.editTitle') }}</h2>
        </template>
        <NoteForm
          mode="edit"
          :note="note"
          :loading="saving"
          show-cancel
          @submit="handleSubmit"
          @cancel="goBack"
        />
      </UCard>

      <UCard
        class="mt-4 border-error/30"
        :ui="{ body: 'flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5' }"
      >
        <div class="space-y-0.5">
          <p class="font-medium text-highlighted">{{ t('notes.delete.title') }}</p>
          <p class="text-sm text-muted">
            {{ t('notes.delete.description', { title: note.title }) }}
          </p>
        </div>
        <UButton
          icon="i-lucide-trash-2"
          color="error"
          variant="soft"
          :label="t('common.delete')"
          @click="deleteOpen = true"
        />
      </UCard>
    </template>

    <UEmpty
      v-else
      icon="i-lucide-file-question"
      :title="t('notes.detail.notFoundTitle')"
      :description="t('notes.detail.notFoundDescription')"
      variant="naked"
      class="py-12"
    >
      <template #actions>
        <UButton
          icon="i-lucide-arrow-left"
          color="primary"
          :label="t('notes.detail.back')"
          @click="goBack"
        />
      </template>
    </UEmpty>

    <ConfirmModal
      v-model:open="deleteOpen"
      :title="t('notes.delete.title')"
      :description="deleteDescription"
      :confirm-label="t('notes.delete.confirm')"
      :loading="deleting"
      color="error"
      @confirm="handleDelete"
    />
  </UContainer>
</template>
