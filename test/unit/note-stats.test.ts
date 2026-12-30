import { describe, expect, it } from 'vitest'
import type { Note } from '../../shared/schemas/note'
import { computeNoteStats, toDateKey } from '../../shared/utils/note-stats'

const NOW = new Date('2026-12-29T12:00:00.000Z')

const notes: Note[] = [
  {
    id: '0b6f3a1e-3a1c-4d38-9f4c-1a2b3c4d5e01',
    title: 'Creada hoy',
    body: '',
    category: 'work',
    priority: 'high',
    completed: false,
    createdAt: '2026-12-29T09:00:00.000Z',
    updatedAt: '2026-12-29T09:00:00.000Z',
    completedAt: null,
  },
  {
    id: '0b6f3a1e-3a1c-4d38-9f4c-1a2b3c4d5e02',
    title: 'Completada ayer',
    body: '',
    category: 'personal',
    priority: 'medium',
    completed: true,
    createdAt: '2026-12-26T09:00:00.000Z',
    updatedAt: '2026-12-28T09:00:00.000Z',
    completedAt: '2026-12-28T09:00:00.000Z',
  },
  {
    id: '0b6f3a1e-3a1c-4d38-9f4c-1a2b3c4d5e03',
    title: 'Antigua',
    body: '',
    category: 'work',
    priority: 'low',
    completed: true,
    createdAt: '2026-12-10T09:00:00.000Z',
    updatedAt: '2026-12-11T09:00:00.000Z',
    completedAt: '2026-12-11T09:00:00.000Z',
  },
]

describe('computeNoteStats', () => {
  it('computes totals and rates', () => {
    const stats = computeNoteStats(notes, NOW)
    expect(stats.total).toBe(3)
    expect(stats.completed).toBe(2)
    expect(stats.active).toBe(1)
    expect(stats.completionRate).toBe(67)
  })

  it('breaks notes down by category and priority keeping a stable order', () => {
    const stats = computeNoteStats(notes, NOW)
    expect(stats.byCategory).toEqual([
      { category: 'work', total: 2, active: 1, completed: 1 },
      { category: 'personal', total: 1, active: 0, completed: 1 },
      { category: 'ideas', total: 0, active: 0, completed: 0 },
      { category: 'study', total: 0, active: 0, completed: 0 },
    ])
    expect(stats.byPriority).toEqual([
      { priority: 'low', total: 1, completed: 1 },
      { priority: 'medium', total: 1, completed: 1 },
      { priority: 'high', total: 1, completed: 0 },
    ])
  })

  it('builds a seven day activity window in UTC', () => {
    const stats = computeNoteStats(notes, NOW)
    expect(stats.activity).toHaveLength(7)
    expect(stats.activity[0]?.date).toBe('2026-12-23')
    expect(stats.activity[6]?.date).toBe('2026-12-29')
    expect(stats.activity.find((point) => point.date === '2026-12-29')).toEqual({
      date: '2026-12-29',
      created: 1,
      completed: 0,
    })
    expect(stats.activity.find((point) => point.date === '2026-12-28')).toEqual({
      date: '2026-12-28',
      created: 0,
      completed: 1,
    })
  })

  it('handles an empty list', () => {
    const stats = computeNoteStats([], NOW)
    expect(stats.total).toBe(0)
    expect(stats.completionRate).toBe(0)
    expect(stats.activity).toHaveLength(7)
    expect(stats.activity.every((point) => point.created === 0 && point.completed === 0)).toBe(true)
  })
})

describe('toDateKey', () => {
  it('formats the UTC date', () => {
    expect(toDateKey(new Date('2026-12-29T23:59:59.000Z'))).toBe('2026-12-29')
  })
})
