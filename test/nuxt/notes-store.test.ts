import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { NOTES_STORAGE_KEY, useNotesStore } from '../../app/stores/notes'
import type { Note } from '../../shared/schemas/note'
import { noteListSchema, noteSchema } from '../../shared/schemas/note'

const { fetchMock } = vi.hoisted(() => ({ fetchMock: vi.fn() }))

mockNuxtImport('$fetch', () => fetchMock)

function makeNote(overrides: Partial<Note> & Pick<Note, 'id' | 'title'>): Note {
  return {
    body: '',
    category: 'work',
    priority: 'medium',
    completed: false,
    createdAt: '2026-12-20T10:00:00.000Z',
    updatedAt: '2026-12-20T10:00:00.000Z',
    completedAt: null,
    ...overrides,
  }
}

const noteA = makeNote({
  id: '0b6f3a1e-3a1c-4d38-9f4c-1a2b3c4d5e01',
  title: 'Nota A',
  createdAt: '2026-12-20T10:00:00.000Z',
})
const noteB = makeNote({
  id: '0b6f3a1e-3a1c-4d38-9f4c-1a2b3c4d5e02',
  title: 'Nota B',
  category: 'personal',
  createdAt: '2026-12-21T10:00:00.000Z',
})

function readSnapshot(): Note[] | null {
  const raw = localStorage.getItem(NOTES_STORAGE_KEY)
  return raw ? noteListSchema.parse(JSON.parse(raw)) : null
}

describe('useNotesStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
    fetchMock.mockReset()
  })

  it('loads notes from the API on init and persists a snapshot', async () => {
    fetchMock.mockResolvedValueOnce([noteA, noteB])
    const store = useNotesStore()

    await store.init()

    expect(fetchMock).toHaveBeenCalledWith('/api/notes')
    expect(store.notes).toEqual([noteA, noteB])
    expect(store.initialized).toBe(true)
    expect(store.error).toBeNull()
    expect(readSnapshot()).toEqual([noteA, noteB])
  })

  it('prefers the localStorage snapshot over the API', async () => {
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify([noteB]))
    const store = useNotesStore()

    await store.init()

    expect(fetchMock).not.toHaveBeenCalled()
    expect(store.notes).toEqual([noteB])
    expect(store.hydratedFromStorage).toBe(true)
  })

  it('respects an empty snapshot as a valid state', async () => {
    localStorage.setItem(NOTES_STORAGE_KEY, '[]')
    const store = useNotesStore()

    await store.init()

    expect(fetchMock).not.toHaveBeenCalled()
    expect(store.notes).toEqual([])
    expect(store.initialized).toBe(true)
  })

  it('discards an invalid snapshot and falls back to the API', async () => {
    localStorage.setItem(NOTES_STORAGE_KEY, '{invalid json')
    fetchMock.mockResolvedValueOnce([noteA])
    const store = useNotesStore()

    await store.init()

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(store.notes).toEqual([noteA])
    expect(readSnapshot()).toEqual([noteA])
  })

  it('records an error when the API fails and there is no snapshot', async () => {
    fetchMock.mockRejectedValueOnce({ statusCode: 500, data: { data: { code: 'UNKNOWN' } } })
    const store = useNotesStore()

    await store.init()

    expect(store.initialized).toBe(false)
    expect(store.error).toBe('UNKNOWN')
    expect(store.notes).toEqual([])
  })

  it('creates notes through the API and persists them', async () => {
    localStorage.setItem(NOTES_STORAGE_KEY, '[]')
    const store = useNotesStore()
    await store.init()

    const created = makeNote({
      id: '0b6f3a1e-3a1c-4d38-9f4c-1a2b3c4d5e03',
      title: 'Creada',
      body: 'Contenido',
      category: 'ideas',
      priority: 'high',
    })
    fetchMock.mockResolvedValueOnce(created)

    const result = await store.createNote({
      title: 'Creada',
      body: 'Contenido',
      category: 'ideas',
      priority: 'high',
    })

    expect(fetchMock).toHaveBeenCalledWith('/api/notes', {
      method: 'POST',
      body: { title: 'Creada', body: 'Contenido', category: 'ideas', priority: 'high' },
    })
    expect(result).toEqual(created)
    expect(store.notes).toEqual([created])
    expect(readSnapshot()).toEqual([created])
  })

  it('creates notes locally when the API is unreachable', async () => {
    localStorage.setItem(NOTES_STORAGE_KEY, '[]')
    const store = useNotesStore()
    await store.init()
    fetchMock.mockRejectedValueOnce(new Error('network down'))

    const created = await store.createNote({
      title: 'Sin red',
      body: '',
      category: 'personal',
      priority: 'low',
    })

    expect(noteSchema.safeParse(created).success).toBe(true)
    expect(created.title).toBe('Sin red')
    expect(created.completed).toBe(false)
    expect(store.notes).toEqual([created])
    expect(readSnapshot()).toEqual([created])
  })

  it('updates notes through the API', async () => {
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify([noteA]))
    const store = useNotesStore()
    await store.init()

    const updated = {
      ...noteA,
      title: 'Nota A editada',
      completed: true,
      completedAt: '2026-12-22T10:00:00.000Z',
    }
    fetchMock.mockResolvedValueOnce(updated)

    const result = await store.updateNote(noteA.id, { title: 'Nota A editada', completed: true })

    expect(fetchMock).toHaveBeenCalledWith(`/api/notes/${noteA.id}`, {
      method: 'PATCH',
      body: { title: 'Nota A editada', completed: true },
    })
    expect(result).toEqual(updated)
    expect(store.notes[0]).toEqual(updated)
    expect(readSnapshot()).toEqual([updated])
  })

  it('applies updates locally when the ephemeral API lost the note', async () => {
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify([noteA]))
    const store = useNotesStore()
    await store.init()
    fetchMock.mockRejectedValueOnce({
      statusCode: 404,
      data: { data: { code: 'NOTE_NOT_FOUND' } },
    })

    const updated = await store.updateNote(noteA.id, { title: 'Local', completed: true })

    expect(updated.title).toBe('Local')
    expect(updated.completed).toBe(true)
    expect(updated.completedAt).toBeTruthy()
    expect(noteSchema.safeParse(updated).success).toBe(true)
    expect(store.notes[0]?.title).toBe('Local')
    expect(readSnapshot()?.[0]?.title).toBe('Local')
  })

  it('does not swallow validation errors from the API', async () => {
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify([noteA]))
    const store = useNotesStore()
    await store.init()
    fetchMock.mockRejectedValueOnce({
      statusCode: 400,
      data: { data: { code: 'VALIDATION' } },
    })

    await expect(store.updateNote(noteA.id, { title: 'x' })).rejects.toBeDefined()
    expect(store.notes[0]).toEqual(noteA)
  })

  it('toggles completion', async () => {
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify([noteA]))
    const store = useNotesStore()
    await store.init()
    fetchMock.mockResolvedValueOnce({
      ...noteA,
      completed: true,
      completedAt: '2026-12-22T10:00:00.000Z',
    })

    const updated = await store.toggleCompleted(noteA.id)

    expect(fetchMock).toHaveBeenCalledWith(`/api/notes/${noteA.id}`, {
      method: 'PATCH',
      body: { completed: true },
    })
    expect(updated.completed).toBe(true)
  })

  it('deletes notes through the API', async () => {
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify([noteA, noteB]))
    const store = useNotesStore()
    await store.init()
    fetchMock.mockResolvedValueOnce(null)

    await store.deleteNote(noteA.id)

    expect(fetchMock).toHaveBeenCalledWith(`/api/notes/${noteA.id}`, { method: 'DELETE' })
    expect(store.notes).toEqual([noteB])
    expect(readSnapshot()).toEqual([noteB])
  })

  it('deletes notes locally when the API returns 404', async () => {
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify([noteA]))
    const store = useNotesStore()
    await store.init()
    fetchMock.mockRejectedValueOnce({ statusCode: 404, data: { data: { code: 'NOTE_NOT_FOUND' } } })

    await store.deleteNote(noteA.id)

    expect(store.notes).toEqual([])
    expect(readSnapshot()).toEqual([])
  })

  it('resets the demo through the API', async () => {
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify([noteA]))
    const store = useNotesStore()
    await store.init()
    fetchMock.mockResolvedValueOnce([noteB])

    await store.resetDemo()

    expect(fetchMock).toHaveBeenCalledWith('/api/notes/reset', { method: 'POST' })
    expect(store.notes).toEqual([noteB])
    expect(readSnapshot()).toEqual([noteB])
  })

  it('resets the demo with seed notes when the API is unreachable', async () => {
    localStorage.setItem(NOTES_STORAGE_KEY, '[]')
    const store = useNotesStore()
    await store.init()
    fetchMock.mockRejectedValueOnce(new Error('offline'))

    const notes = await store.resetDemo()

    expect(notes.length).toBeGreaterThan(0)
    expect(notes.every((note) => noteSchema.safeParse(note).success)).toBe(true)
    expect(readSnapshot()).toEqual(notes)
  })

  it('overlays the local snapshot after SSR hydration', () => {
    const store = useNotesStore()
    store.notes = [noteA]
    store.initialized = true
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify([noteB]))

    store.syncStorageOnMount()

    expect(store.notes).toEqual([noteB])
    expect(store.hydratedFromStorage).toBe(true)
  })

  it('persists SSR data when no snapshot exists yet', () => {
    const store = useNotesStore()
    store.notes = [noteA]
    store.initialized = true

    store.syncStorageOnMount()

    expect(readSnapshot()).toEqual([noteA])
  })
})
