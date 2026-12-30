import { describe, expect, it } from 'vitest'
import { noteSchema } from '../../shared/schemas/note'
import { applyNoteUpdate, createNoteEntity } from '../../shared/utils/note-entity'
import { createSeedNotes } from '../../shared/utils/note-seed'

describe('createNoteEntity', () => {
  it('creates a note with provided id and date', () => {
    const now = new Date('2026-12-29T10:00:00.000Z')
    const note = createNoteEntity(
      { title: 'Nueva', body: 'Contenido', category: 'study', priority: 'high' },
      { id: '0b6f3a1e-3a1c-4d38-9f4c-1a2b3c4d5eff', now },
    )

    expect(note).toEqual({
      id: '0b6f3a1e-3a1c-4d38-9f4c-1a2b3c4d5eff',
      title: 'Nueva',
      body: 'Contenido',
      category: 'study',
      priority: 'high',
      completed: false,
      createdAt: '2026-12-29T10:00:00.000Z',
      updatedAt: '2026-12-29T10:00:00.000Z',
      completedAt: null,
    })
    expect(noteSchema.safeParse(note).success).toBe(true)
  })

  it('generates a uuid by default', () => {
    const note = createNoteEntity({ title: 'Otra', body: '', category: 'work', priority: 'low' })
    expect(noteSchema.safeParse(note).success).toBe(true)
  })
})

describe('applyNoteUpdate', () => {
  const base = createNoteEntity(
    { title: 'Original', body: 'Texto', category: 'work', priority: 'medium' },
    { id: '0b6f3a1e-3a1c-4d38-9f4c-1a2b3c4d5efe', now: new Date('2026-12-29T10:00:00.000Z') },
  )

  it('updates fields and sets updatedAt', () => {
    const updated = applyNoteUpdate(
      base,
      { title: 'Cambiada' },
      new Date('2026-12-29T11:00:00.000Z'),
    )
    expect(updated.title).toBe('Cambiada')
    expect(updated.body).toBe('Texto')
    expect(updated.completed).toBe(false)
    expect(updated.completedAt).toBeNull()
    expect(updated.updatedAt).toBe('2026-12-29T11:00:00.000Z')
    expect(updated.createdAt).toBe(base.createdAt)
  })

  it('sets and clears completedAt when completion changes', () => {
    const completedAt = new Date('2026-12-29T12:00:00.000Z')
    const completed = applyNoteUpdate(base, { completed: true }, completedAt)
    expect(completed.completed).toBe(true)
    expect(completed.completedAt).toBe('2026-12-29T12:00:00.000Z')

    const kept = applyNoteUpdate(
      completed,
      { title: 'Otro título' },
      new Date('2026-12-29T13:00:00.000Z'),
    )
    expect(kept.completedAt).toBe('2026-12-29T12:00:00.000Z')

    const reopened = applyNoteUpdate(
      completed,
      { completed: false },
      new Date('2026-12-29T14:00:00.000Z'),
    )
    expect(reopened.completed).toBe(false)
    expect(reopened.completedAt).toBeNull()
  })
})

describe('createSeedNotes', () => {
  it('creates valid deterministic seed notes', () => {
    const now = new Date('2026-12-29T12:00:00.000Z')
    const first = createSeedNotes(now)
    const second = createSeedNotes(now)

    expect(first).toHaveLength(9)
    expect(first).toEqual(second)
    expect(new Set(first.map((note) => note.id)).size).toBe(first.length)
    expect(first.every((note) => noteSchema.safeParse(note).success)).toBe(true)
    expect(first.some((note) => note.completed && note.completedAt)).toBe(true)
    expect(first.some((note) => !note.completed && note.completedAt === null)).toBe(true)
  })
})
