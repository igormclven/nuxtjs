import { describe, expect, it } from 'vitest'
import type { Note } from '../../shared/schemas/note'
import {
  filterNotes,
  normalizeSearchText,
  queryNotes,
  sortNotes,
} from '../../shared/utils/note-query'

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

const notes: Note[] = [
  makeNote({
    id: '1',
    title: 'Comprar café',
    body: 'Grano de origen',
    category: 'personal',
    priority: 'low',
    createdAt: '2026-12-21T10:00:00.000Z',
  }),
  makeNote({
    id: '2',
    title: 'Preparar demo',
    body: 'Repasar la guía de arquitectura',
    category: 'work',
    priority: 'high',
    completed: true,
    createdAt: '2026-12-25T10:00:00.000Z',
    completedAt: '2026-12-26T10:00:00.000Z',
  }),
  makeNote({
    id: '3',
    title: 'Ideas para la landing',
    body: 'Sección de gráficos',
    category: 'ideas',
    priority: 'medium',
    createdAt: '2026-12-23T10:00:00.000Z',
  }),
  makeNote({
    id: '4',
    title: 'Estudiar WebMCP',
    body: 'Leer la documentación de Nuxt',
    category: 'study',
    priority: 'high',
    createdAt: '2026-12-22T10:00:00.000Z',
  }),
]

describe('normalizeSearchText', () => {
  it('lowercases and removes accents', () => {
    expect(normalizeSearchText('Café CON leche')).toBe('cafe con leche')
  })
})

describe('filterNotes', () => {
  it('searches title and body ignoring accents and case', () => {
    const base = { status: 'all', sort: 'recent' } as const
    expect(filterNotes(notes, { ...base, q: 'cafe' }).map((note) => note.id)).toEqual(['1'])
    expect(filterNotes(notes, { ...base, q: 'DOCUMENTACION' }).map((note) => note.id)).toEqual([
      '4',
    ])
    expect(filterNotes(notes, { ...base, q: 'sin coincidencias' })).toEqual([])
  })

  it('filters by status, category and priority', () => {
    const base = { status: 'all', sort: 'recent' } as const
    expect(filterNotes(notes, { ...base, status: 'completed' }).map((note) => note.id)).toEqual([
      '2',
    ])
    expect(filterNotes(notes, { ...base, status: 'active' }).map((note) => note.id)).toEqual([
      '1',
      '3',
      '4',
    ])
    expect(filterNotes(notes, { ...base, category: 'ideas' }).map((note) => note.id)).toEqual(['3'])
    expect(filterNotes(notes, { ...base, priority: 'high' }).map((note) => note.id)).toEqual([
      '2',
      '4',
    ])
  })
})

describe('sortNotes', () => {
  it('sorts by recent, oldest, title and priority', () => {
    expect(sortNotes(notes, 'recent').map((note) => note.id)).toEqual(['2', '3', '4', '1'])
    expect(sortNotes(notes, 'oldest').map((note) => note.id)).toEqual(['1', '4', '3', '2'])
    expect(sortNotes(notes, 'title').map((note) => note.id)).toEqual(['1', '4', '3', '2'])
    expect(sortNotes(notes, 'priority').map((note) => note.id)).toEqual(['2', '4', '3', '1'])
  })

  it('does not mutate the input array', () => {
    const original = notes.map((note) => note.id)
    sortNotes(notes, 'title')
    expect(notes.map((note) => note.id)).toEqual(original)
  })
})

describe('queryNotes', () => {
  it('combines filters and sorting', () => {
    const result = queryNotes(notes, {
      q: 'nuxt',
      status: 'active',
      category: 'study',
      priority: 'high',
      sort: 'title',
    })
    expect(result.map((note) => note.id)).toEqual(['4'])
  })
})
