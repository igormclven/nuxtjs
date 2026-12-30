import { beforeEach, describe, expect, it } from 'vitest'
import { InMemoryNotesRepository } from '../../server/utils/notes-repository'
import type { Note } from '../../shared/schemas/note'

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

const seedNotes = (): Note[] => [
  makeNote({
    id: '0b6f3a1e-3a1c-4d38-9f4c-1a2b3c4d5e01',
    title: 'Primera nota',
    category: 'work',
    priority: 'high',
    createdAt: '2026-12-20T10:00:00.000Z',
  }),
  makeNote({
    id: '0b6f3a1e-3a1c-4d38-9f4c-1a2b3c4d5e02',
    title: 'Segunda nota',
    category: 'personal',
    priority: 'low',
    body: 'Contenido de la segunda nota',
    createdAt: '2026-12-21T10:00:00.000Z',
  }),
]

describe('InMemoryNotesRepository', () => {
  let repository: InMemoryNotesRepository

  beforeEach(() => {
    repository = new InMemoryNotesRepository(seedNotes)
  })

  it('lists notes sorted by most recent by default', () => {
    expect(repository.list().map((note) => note.title)).toEqual(['Segunda nota', 'Primera nota'])
  })

  it('filters and sorts using the query helpers', () => {
    const notes = repository.list({
      q: 'segunda',
      status: 'active',
      category: 'personal',
      priority: 'low',
      sort: 'title',
    })
    expect(notes.map((note) => note.title)).toEqual(['Segunda nota'])

    expect(repository.list({ status: 'all', sort: 'priority' }).map((note) => note.title)).toEqual([
      'Primera nota',
      'Segunda nota',
    ])
  })

  it('gets notes and returns copies', () => {
    const note = repository.get('0b6f3a1e-3a1c-4d38-9f4c-1a2b3c4d5e01')
    expect(note?.title).toBe('Primera nota')

    if (note) note.title = 'Mutada desde fuera'
    expect(repository.get('0b6f3a1e-3a1c-4d38-9f4c-1a2b3c4d5e01')?.title).toBe('Primera nota')
    expect(repository.get('00000000-0000-4000-8000-000000000000')).toBeUndefined()
  })

  it('creates notes with a generated id and timestamps', () => {
    const created = repository.create({
      title: 'Nota nueva',
      body: 'Detalles',
      category: 'ideas',
      priority: 'medium',
    })

    expect(created.id).toMatch(/^[0-9a-f-]{36}$/)
    expect(created.completed).toBe(false)
    expect(created.completedAt).toBeNull()
    expect(created.createdAt).toBe(created.updatedAt)
    expect(repository.get(created.id)).toEqual(created)
    expect(repository.list()).toHaveLength(3)
  })

  it('updates notes and manages completedAt', () => {
    const id = '0b6f3a1e-3a1c-4d38-9f4c-1a2b3c4d5e01'
    const updated = repository.update(id, { title: 'Título actualizado', completed: true })

    expect(updated?.title).toBe('Título actualizado')
    expect(updated?.completed).toBe(true)
    expect(updated?.completedAt).toBeTruthy()
    expect(updated?.updatedAt).not.toBe(updated?.createdAt)

    const reopened = repository.update(id, { completed: false })
    expect(reopened?.completed).toBe(false)
    expect(reopened?.completedAt).toBeNull()
    expect(
      repository.update('00000000-0000-4000-8000-000000000000', { title: 'Nada' }),
    ).toBeUndefined()
  })

  it('removes notes and resets to the seed', () => {
    const id = '0b6f3a1e-3a1c-4d38-9f4c-1a2b3c4d5e01'
    expect(repository.remove(id)).toBe(true)
    expect(repository.remove(id)).toBe(false)
    expect(repository.list()).toHaveLength(1)

    const restored = repository.reset()
    expect(restored).toHaveLength(2)
    expect(repository.get(id)?.title).toBe('Primera nota')
  })
})
