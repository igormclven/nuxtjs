<script setup lang="ts">
import { computed, reactive, watch } from 'vue'
import { z } from 'zod'
import type {
  Note,
  NoteCategory,
  NoteFormPayload,
  NotePriority,
  NoteValidationMessages,
} from '#shared/schemas/note'
import { createNoteFormSchema } from '#shared/schemas/note'

const props = withDefaults(
  defineProps<{
    note?: Note | null
    mode?: 'create' | 'edit'
    loading?: boolean
    showCancel?: boolean
  }>(),
  {
    note: null,
    mode: 'create',
    loading: false,
    showCancel: true,
  },
)

const emit = defineEmits<{
  submit: [payload: NoteFormPayload]
  cancel: []
}>()

const { t } = useI18n()

interface NoteFormState {
  title: string
  body: string
  category: NoteCategory
  priority: NotePriority
  completed: boolean
}

const state = reactive<NoteFormState>({
  title: props.note?.title ?? '',
  body: props.note?.body ?? '',
  category: props.note?.category ?? 'personal',
  priority: props.note?.priority ?? 'medium',
  completed: props.note?.completed ?? false,
})

watch(
  () => props.note,
  (note) => {
    if (!note) return
    state.title = note.title
    state.body = note.body
    state.category = note.category
    state.priority = note.priority
    state.completed = note.completed
  },
)

const messages = computed<NoteValidationMessages>(() => ({
  titleMin: t('notes.validation.titleMin'),
  titleMax: t('notes.validation.titleMax'),
  bodyMax: t('notes.validation.bodyMax'),
  category: t('notes.validation.category'),
  priority: t('notes.validation.priority'),
}))

const schema = computed(() =>
  createNoteFormSchema(messages.value).extend({
    completed: z.boolean().optional(),
  }),
)

const categoryItems = computed(() => [
  { label: t('notes.categories.work'), value: 'work' },
  { label: t('notes.categories.personal'), value: 'personal' },
  { label: t('notes.categories.ideas'), value: 'ideas' },
  { label: t('notes.categories.study'), value: 'study' },
])

const priorityItems = computed(() => [
  { label: t('notes.priorities.low'), value: 'low' },
  { label: t('notes.priorities.medium'), value: 'medium' },
  { label: t('notes.priorities.high'), value: 'high' },
])

type NoteFormSubmitData = Omit<NoteFormPayload, 'completed'> & { completed?: boolean }

/**
 * Crea una nota nueva o guarda los cambios de la nota que se está editando. Use when the user asks to create a note or save changes to the current note.
 * @tool
 */
function saveNote(event?: { data: NoteFormSubmitData }): void {
  if (!event) return
  emit('submit', {
    title: event.data.title,
    body: event.data.body,
    category: event.data.category,
    priority: event.data.priority,
    completed: event.data.completed ?? state.completed,
  })
}
</script>

<template>
  <UForm :schema="schema" :state="state" class="space-y-4" @submit="saveNote">
    <UFormField :label="t('notes.form.title')" name="title" required>
      <UInput
        v-model="state.title"
        :placeholder="t('notes.form.titlePlaceholder')"
        autocomplete="off"
        required
        class="w-full"
      />
    </UFormField>

    <UFormField :label="t('notes.form.body')" name="body">
      <UTextarea
        v-model="state.body"
        :placeholder="t('notes.form.bodyPlaceholder')"
        :rows="5"
        autoresize
        class="w-full"
      />
    </UFormField>

    <div class="grid gap-4 sm:grid-cols-2">
      <UFormField :label="t('notes.form.category')" name="category" required>
        <USelect v-model="state.category" :items="categoryItems" class="w-full" />
      </UFormField>

      <UFormField :label="t('notes.form.priority')" name="priority" required>
        <USelect v-model="state.priority" :items="priorityItems" class="w-full" />
      </UFormField>
    </div>

    <UFormField v-if="mode === 'edit'" name="completed">
      <UCheckbox v-model="state.completed" :label="t('notes.form.completed')" />
    </UFormField>

    <div class="flex flex-wrap justify-end gap-2 pt-2">
      <UButton
        v-if="showCancel"
        type="button"
        color="neutral"
        variant="ghost"
        :label="t('notes.form.cancel')"
        :disabled="loading"
        @click="emit('cancel')"
      />
      <UButton
        type="submit"
        color="primary"
        :loading="loading"
        :label="mode === 'edit' ? t('notes.form.editSubmit') : t('notes.form.createSubmit')"
      />
    </div>
  </UForm>
</template>
