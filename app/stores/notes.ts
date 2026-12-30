import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Note, NoteCreateInput, NoteUpdateInput } from '#shared/schemas/note'
import { noteListSchema } from '#shared/schemas/note'
import { applyNoteUpdate, createNoteEntity } from '#shared/utils/note-entity'
import { createSeedNotes } from '#shared/utils/note-seed'
import { computeNoteStats } from '#shared/utils/note-stats'

export const NOTES_STORAGE_KEY = 'nuxt-notes:v1'

export const useNotesStore = defineStore('notes', () => {
  const notes = ref<Note[]>([])
  const initialized = ref(false)
  const hydratedFromStorage = ref(false)
  const loading = ref(false)
  const error = ref<string | null>(null)

  let storageChecked = false
  let pending: Promise<void> | null = null

  const stats = computed(() => computeNoteStats(notes.value))
  const hasNotes = computed(() => notes.value.length > 0)

  function persist(): void {
    if (!import.meta.client) return
    try {
      localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes.value))
    } catch (cause) {
      console.warn('[nuxt-notes] No se pudo guardar el snapshot local.', cause)
    }
  }

  function hydrateFromStorage(): boolean {
    if (!import.meta.client) return false
    if (storageChecked) return hydratedFromStorage.value
    storageChecked = true

    try {
      const raw = localStorage.getItem(NOTES_STORAGE_KEY)
      if (!raw) return false

      const parsed = noteListSchema.safeParse(JSON.parse(raw))
      if (!parsed.success) {
        localStorage.removeItem(NOTES_STORAGE_KEY)
        return false
      }

      notes.value = parsed.data
      initialized.value = true
      hydratedFromStorage.value = true
      return true
    } catch (cause) {
      console.warn('[nuxt-notes] Snapshot local inválido, se descarta.', cause)
      try {
        localStorage.removeItem(NOTES_STORAGE_KEY)
      } catch {
        // ignore storage cleanup errors
      }
      return false
    }
  }

  function syncStorageOnMount(): void {
    if (!import.meta.client) return
    const hadSnapshot = hydrateFromStorage()
    if (!hadSnapshot && initialized.value) persist()
  }

  async function init(): Promise<void> {
    if (import.meta.client) hydrateFromStorage()
    if (initialized.value) return
    if (pending) return pending

    loading.value = true
    error.value = null

    const task = (async () => {
      try {
        const data = await $fetch<Note[]>('/api/notes')
        notes.value = noteListSchema.parse(data)
        initialized.value = true
        if (import.meta.client) {
          hydratedFromStorage.value = true
          persist()
        }
      } catch (cause) {
        error.value = getErrorCode(cause)
        if (!initialized.value) notes.value = []
      } finally {
        loading.value = false
        pending = null
      }
    })()

    pending = task
    return task
  }

  async function createNote(input: NoteCreateInput): Promise<Note> {
    let note: Note
    try {
      note = await $fetch<Note>('/api/notes', { method: 'POST', body: input })
    } catch (cause) {
      if (!canFallbackToLocal(cause)) throw cause
      note = createNoteEntity(input)
    }

    notes.value = [note, ...notes.value]
    initialized.value = true
    hydratedFromStorage.value = true
    error.value = null
    persist()
    return note
  }

  async function updateNote(id: string, input: NoteUpdateInput): Promise<Note> {
    const current = notes.value.find((note) => note.id === id)

    let updated: Note
    try {
      updated = await $fetch<Note>(`/api/notes/${id}`, { method: 'PATCH', body: input })
    } catch (cause) {
      if (!canFallbackToLocal(cause) || !current) throw cause
      updated = applyNoteUpdate(current, input)
    }

    notes.value = current
      ? notes.value.map((note) => (note.id === id ? updated : note))
      : [updated, ...notes.value]
    initialized.value = true
    hydratedFromStorage.value = true
    error.value = null
    persist()
    return updated
  }

  async function toggleCompleted(id: string): Promise<Note> {
    const current = notes.value.find((note) => note.id === id)
    if (!current) throw new Error('NOTE_NOT_FOUND')
    return updateNote(id, { completed: !current.completed })
  }

  async function deleteNote(id: string): Promise<void> {
    try {
      await $fetch(`/api/notes/${id}`, { method: 'DELETE' })
    } catch (cause) {
      if (!canFallbackToLocal(cause)) throw cause
    }

    notes.value = notes.value.filter((note) => note.id !== id)
    initialized.value = true
    hydratedFromStorage.value = true
    error.value = null
    persist()
  }

  async function resetDemo(): Promise<Note[]> {
    let next: Note[]
    try {
      next = noteListSchema.parse(await $fetch<Note[]>('/api/notes/reset', { method: 'POST' }))
    } catch (cause) {
      if (!canFallbackToLocal(cause)) throw cause
      next = createSeedNotes()
    }

    notes.value = next
    initialized.value = true
    hydratedFromStorage.value = true
    error.value = null
    persist()
    return next
  }

  return {
    notes,
    initialized,
    hydratedFromStorage,
    loading,
    error,
    stats,
    hasNotes,
    init,
    syncStorageOnMount,
    createNote,
    updateNote,
    toggleCompleted,
    deleteNote,
    resetDemo,
  }
})
