import type { MaybeRefOrGetter } from 'vue'
import { computed, ref, toValue } from 'vue'
import type { Note, NoteCategory, NotePriority, NoteSort, NoteStatus } from '#shared/schemas/note'
import { queryNotes } from '#shared/utils/note-query'

export function useNoteFilters(notes: MaybeRefOrGetter<Note[]>) {
  const search = ref('')
  const status = ref<NoteStatus>('all')
  const category = ref<NoteCategory | 'all'>('all')
  const priority = ref<NotePriority | 'all'>('all')
  const sort = ref<NoteSort>('recent')

  const filteredNotes = computed(() =>
    queryNotes(toValue(notes), {
      q: search.value.trim() || undefined,
      status: status.value,
      category: category.value === 'all' ? undefined : category.value,
      priority: priority.value === 'all' ? undefined : priority.value,
      sort: sort.value,
    }),
  )

  const hasActiveFilters = computed(
    () =>
      search.value.trim() !== '' ||
      status.value !== 'all' ||
      category.value !== 'all' ||
      priority.value !== 'all' ||
      sort.value !== 'recent',
  )

  function clearFilters(): void {
    search.value = ''
    status.value = 'all'
    category.value = 'all'
    priority.value = 'all'
    sort.value = 'recent'
  }

  return {
    search,
    status,
    category,
    priority,
    sort,
    filteredNotes,
    hasActiveFilters,
    clearFilters,
  }
}
