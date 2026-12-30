import type { Note, NotePriority, NoteQuery, NoteSort } from '../schemas/note'

const PRIORITY_RANK: Record<NotePriority, number> = {
  low: 1,
  medium: 2,
  high: 3,
}

export function normalizeSearchText(value: string): string {
  return value
    .toLocaleLowerCase('es')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
}

export function filterNotes(notes: readonly Note[], query: NoteQuery): Note[] {
  const search = query.q?.trim() ? normalizeSearchText(query.q.trim()) : ''

  return notes.filter((note) => {
    if (query.status === 'active' && note.completed) return false
    if (query.status === 'completed' && !note.completed) return false
    if (query.category && note.category !== query.category) return false
    if (query.priority && note.priority !== query.priority) return false
    if (search) {
      const haystack = normalizeSearchText(`${note.title} ${note.body}`)
      if (!haystack.includes(search)) return false
    }
    return true
  })
}

export function sortNotes(notes: readonly Note[], sort: NoteSort): Note[] {
  const sorted = [...notes]

  switch (sort) {
    case 'oldest':
      return sorted.sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    case 'title':
      return sorted.sort((a, b) => a.title.localeCompare(b.title, 'es', { sensitivity: 'base' }))
    case 'priority':
      return sorted.sort((a, b) => {
        const byPriority = PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority]
        return byPriority !== 0 ? byPriority : b.createdAt.localeCompare(a.createdAt)
      })
    case 'recent':
      return sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }
}

export function queryNotes(notes: readonly Note[], query: NoteQuery): Note[] {
  return sortNotes(filterNotes(notes, query), query.sort)
}
