import { describe, expect, it } from 'vitest'
import {
  createNoteCreateSchema,
  createNoteQuerySchema,
  noteCreateSchema,
  noteQuerySchema,
  noteSchema,
  noteUpdateSchema,
} from '../../shared/schemas/note'

describe('noteCreateSchema', () => {
  it('accepts a valid note and applies defaults', () => {
    const result = noteCreateSchema.parse({
      title: '  Preparar la demo  ',
      category: 'work',
    })

    expect(result).toEqual({
      title: 'Preparar la demo',
      body: '',
      category: 'work',
      priority: 'medium',
    })
  })

  it('rejects invalid titles, bodies and categories', () => {
    const shortTitle = noteCreateSchema.safeParse({ title: 'ab', category: 'work' })
    expect(shortTitle.success).toBe(false)
    expect(shortTitle.error?.issues[0]?.path).toEqual(['title'])

    const longTitle = noteCreateSchema.safeParse({ title: 'a'.repeat(81), category: 'work' })
    expect(longTitle.success).toBe(false)

    const longBody = noteCreateSchema.safeParse({
      title: 'Nota válida',
      body: 'b'.repeat(2001),
      category: 'work',
    })
    expect(longBody.success).toBe(false)

    const badCategory = noteCreateSchema.safeParse({ title: 'Nota válida', category: 'other' })
    expect(badCategory.success).toBe(false)
  })

  it('supports localized validation messages', () => {
    const schema = createNoteCreateSchema({
      titleMin: 'El título es demasiado corto.',
      category: 'Categoría no válida.',
    })

    const titleResult = schema.safeParse({ title: 'ab', category: 'work' })
    expect(titleResult.error?.issues[0]?.message).toBe('El título es demasiado corto.')

    const categoryResult = schema.safeParse({ title: 'Nota válida', category: 'other' })
    expect(categoryResult.error?.issues[0]?.message).toBe('Categoría no válida.')
  })
})

describe('noteUpdateSchema', () => {
  it('accepts partial updates', () => {
    expect(noteUpdateSchema.parse({ completed: true })).toEqual({ completed: true })
    expect(noteUpdateSchema.parse({ title: 'Nuevo título' })).toEqual({
      title: 'Nuevo título',
    })
  })

  it('rejects empty updates and invalid fields', () => {
    expect(noteUpdateSchema.safeParse({}).success).toBe(false)
    expect(noteUpdateSchema.safeParse({ title: 'ab' }).success).toBe(false)
    expect(noteUpdateSchema.safeParse({ category: 'other' }).success).toBe(false)
  })
})

describe('noteQuerySchema', () => {
  it('applies default filters', () => {
    expect(noteQuerySchema.parse({})).toEqual({ status: 'all', sort: 'recent' })
  })

  it('accepts valid filters and rejects invalid values', () => {
    const parsed = noteQuerySchema.parse({
      q: 'demo',
      status: 'active',
      category: 'work',
      priority: 'high',
      sort: 'priority',
    })
    expect(parsed).toMatchObject({ status: 'active', category: 'work', sort: 'priority' })

    expect(noteQuerySchema.safeParse({ status: 'unknown' }).success).toBe(false)
    expect(noteQuerySchema.safeParse({ category: 'unknown' }).success).toBe(false)
    expect(noteQuerySchema.safeParse({ q: 'x'.repeat(101) }).success).toBe(false)

    const localized = createNoteQuerySchema({ queryTooLong: 'Búsqueda demasiado larga.' })
    expect(localized.safeParse({ q: 'x'.repeat(101) }).error?.issues[0]?.message).toBe(
      'Búsqueda demasiado larga.',
    )
  })
})

describe('noteSchema', () => {
  const validNote = {
    id: '0b6f3a1e-3a1c-4d38-9f4c-1a2b3c4d5e01',
    title: 'Nota',
    body: '',
    category: 'personal',
    priority: 'low',
    completed: false,
    createdAt: '2026-12-29T10:00:00.000Z',
    updatedAt: '2026-12-29T10:00:00.000Z',
    completedAt: null,
  }

  it('accepts a valid entity', () => {
    expect(noteSchema.parse(validNote)).toEqual(validNote)
  })

  it('rejects invalid ids and dates', () => {
    expect(noteSchema.safeParse({ ...validNote, id: 'not-a-uuid' }).success).toBe(false)
    expect(noteSchema.safeParse({ ...validNote, createdAt: 'yesterday' }).success).toBe(false)
  })
})
