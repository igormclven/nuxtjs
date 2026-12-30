<script setup lang="ts">
import { computed } from 'vue'
import type { NoteCategory, NotePriority, NoteSort, NoteStatus } from '#shared/schemas/note'

const search = defineModel<string>('search', { required: true })
const status = defineModel<NoteStatus>('status', { required: true })
const category = defineModel<NoteCategory | 'all'>('category', { required: true })
const priority = defineModel<NotePriority | 'all'>('priority', { required: true })
const sort = defineModel<NoteSort>('sort', { required: true })

defineProps<{
  hasActiveFilters: boolean
}>()

const emit = defineEmits<{
  clear: []
}>()

const { t } = useI18n()

const statusItems = computed(() => [
  { label: t('notes.statusAll'), value: 'all' },
  { label: t('notes.statusActive'), value: 'active' },
  { label: t('notes.statusCompleted'), value: 'completed' },
])

const categoryItems = computed(() => [
  { label: t('notes.allCategories'), value: 'all' },
  { label: t('notes.categories.work'), value: 'work' },
  { label: t('notes.categories.personal'), value: 'personal' },
  { label: t('notes.categories.ideas'), value: 'ideas' },
  { label: t('notes.categories.study'), value: 'study' },
])

const priorityItems = computed(() => [
  { label: t('notes.allPriorities'), value: 'all' },
  { label: t('notes.priorities.high'), value: 'high' },
  { label: t('notes.priorities.medium'), value: 'medium' },
  { label: t('notes.priorities.low'), value: 'low' },
])

const sortItems = computed(() => [
  { label: t('notes.sortRecent'), value: 'recent' },
  { label: t('notes.sortOldest'), value: 'oldest' },
  { label: t('notes.sortTitle'), value: 'title' },
  { label: t('notes.sortPriority'), value: 'priority' },
])
</script>

<template>
  <div class="space-y-3">
    <UInput
      v-model="search"
      icon="i-lucide-search"
      size="lg"
      class="w-full"
      :placeholder="t('notes.searchPlaceholder')"
      :aria-label="t('notes.searchLabel')"
      autocomplete="off"
    />

    <fieldset
      class="m-0 grid gap-3 border-0 p-0 sm:grid-cols-2 lg:grid-cols-4"
      :aria-label="t('notes.filters')"
    >
      <USelect
        v-model="status"
        :items="statusItems"
        :aria-label="t('notes.status')"
        class="w-full"
      />
      <USelect
        v-model="category"
        :items="categoryItems"
        :aria-label="t('notes.category')"
        class="w-full"
      />
      <USelect
        v-model="priority"
        :items="priorityItems"
        :aria-label="t('notes.priority')"
        class="w-full"
      />
      <USelect v-model="sort" :items="sortItems" :aria-label="t('notes.sort')" class="w-full" />
    </fieldset>

    <div v-if="hasActiveFilters" class="flex justify-end">
      <UButton
        icon="i-lucide-filter-x"
        color="neutral"
        variant="link"
        size="sm"
        :label="t('notes.clearFilters')"
        @click="emit('clear')"
      />
    </div>
  </div>
</template>
