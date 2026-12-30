import type { Note, NoteCategory, NotePriority } from '../schemas/note'

const DAY_MS = 24 * 60 * 60 * 1000

const CATEGORIES: NoteCategory[] = ['work', 'personal', 'ideas', 'study']
const PRIORITIES: NotePriority[] = ['low', 'medium', 'high']

export interface NoteCategoryStat {
  category: NoteCategory
  total: number
  active: number
  completed: number
}

export interface NotePriorityStat {
  priority: NotePriority
  total: number
  completed: number
}

export interface NoteActivityPoint {
  date: string
  created: number
  completed: number
}

export interface NoteStats {
  total: number
  active: number
  completed: number
  completionRate: number
  byCategory: NoteCategoryStat[]
  byPriority: NotePriorityStat[]
  activity: NoteActivityPoint[]
}

export function toDateKey(date: Date): string {
  return date.toISOString().slice(0, 10)
}

export function computeNoteStats(notes: readonly Note[], now: Date = new Date()): NoteStats {
  const total = notes.length
  const completed = notes.filter((note) => note.completed).length
  const active = total - completed

  const byCategory = CATEGORIES.map<NoteCategoryStat>((category) => {
    const inCategory = notes.filter((note) => note.category === category)
    const done = inCategory.filter((note) => note.completed).length
    return {
      category,
      total: inCategory.length,
      active: inCategory.length - done,
      completed: done,
    }
  })

  const byPriority = PRIORITIES.map<NotePriorityStat>((priority) => {
    const inPriority = notes.filter((note) => note.priority === priority)
    return {
      priority,
      total: inPriority.length,
      completed: inPriority.filter((note) => note.completed).length,
    }
  })

  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  const activity: NoteActivityPoint[] = []

  for (let offset = 6; offset >= 0; offset--) {
    const dayStart = todayUtc - offset * DAY_MS
    const date = new Date(dayStart).toISOString().slice(0, 10)
    const created = notes.filter((note) => toDateKey(new Date(note.createdAt)) === date).length
    const done = notes.filter(
      (note) => note.completedAt && toDateKey(new Date(note.completedAt)) === date,
    ).length
    activity.push({ date, created, completed: done })
  }

  return {
    total,
    active,
    completed,
    completionRate: total === 0 ? 0 : Math.round((completed / total) * 100),
    byCategory,
    byPriority,
    activity,
  }
}
