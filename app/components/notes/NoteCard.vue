<script setup lang="ts">
import { computed } from 'vue'
import type { Note, NoteCategory } from '#shared/schemas/note'

const props = defineProps<{
  note: Note
}>()

const emit = defineEmits<{
  toggle: [id: string]
  delete: [note: Note]
}>()

const { t, locale } = useI18n()
const localePath = useLocalePath()

const CATEGORY_ICONS: Record<NoteCategory, string> = {
  work: 'i-lucide-briefcase',
  personal: 'i-lucide-user',
  ideas: 'i-lucide-lightbulb',
  study: 'i-lucide-graduation-cap',
}

const categoryIcon = computed(() => CATEGORY_ICONS[props.note.category])
const notePath = computed(() => localePath(`/notas/${props.note.id}`))

const toggleLabel = computed(() =>
  props.note.completed
    ? t('notes.card.togglePending', { title: props.note.title })
    : t('notes.card.toggleComplete', { title: props.note.title }),
)

const editLabel = computed(() => `${t('notes.card.edit')}: ${props.note.title}`)
const deleteLabel = computed(() => `${t('notes.card.delete')}: ${props.note.title}`)
const updatedLabel = computed(() =>
  t('notes.card.updated', { date: formatDateTime(props.note.updatedAt, locale.value) }),
)
</script>

<template>
  <UCard
    class="transition-colors"
    :class="note.completed ? 'bg-elevated/40' : 'hover:border-primary/40'"
    :ui="{ body: 'p-4 sm:p-5' }"
  >
    <div class="flex items-start gap-3">
      <UButton
        :icon="note.completed ? 'i-lucide-circle-check-big' : 'i-lucide-circle'"
        :color="note.completed ? 'success' : 'neutral'"
        variant="ghost"
        size="md"
        :aria-label="toggleLabel"
        :aria-pressed="note.completed"
        data-testid="note-toggle"
        @click="emit('toggle', note.id)"
      />

      <div class="min-w-0 flex-1 space-y-2">
        <div class="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
          <NuxtLink
            :to="notePath"
            class="text-base font-semibold text-highlighted transition-colors hover:text-primary"
            :class="note.completed ? 'text-muted line-through' : ''"
          >
            {{ note.title }}
          </NuxtLink>

          <div class="flex flex-wrap items-center gap-1.5">
            <UBadge
              :label="t(`notes.categories.${note.category}`)"
              :icon="categoryIcon"
              color="neutral"
              variant="outline"
              size="sm"
            />
            <NotePriorityBadge :priority="note.priority" />
          </div>
        </div>

        <p v-if="note.body" class="line-clamp-2 text-sm text-muted">
          {{ note.body }}
        </p>

        <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span class="text-xs text-dimmed">{{ updatedLabel }}</span>
          <div class="flex items-center gap-1">
            <UButton
              :to="notePath"
              icon="i-lucide-pencil"
              color="neutral"
              variant="ghost"
              size="xs"
              :label="t('common.edit')"
              :aria-label="editLabel"
            />
            <UButton
              icon="i-lucide-trash-2"
              color="error"
              variant="ghost"
              size="xs"
              :label="t('common.delete')"
              :aria-label="deleteLabel"
              data-testid="note-delete"
              @click="emit('delete', note)"
            />
          </div>
        </div>
      </div>
    </div>
  </UCard>
</template>
