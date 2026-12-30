import type { Note, NoteCreateInput, NoteUpdateInput } from '../schemas/note'

export interface CreateNoteEntityOptions {
  id?: string
  now?: Date
}

export function createNoteEntity(
  input: NoteCreateInput,
  options: CreateNoteEntityOptions = {},
): Note {
  const now = (options.now ?? new Date()).toISOString()

  return {
    id: options.id ?? globalThis.crypto.randomUUID(),
    title: input.title,
    body: input.body,
    category: input.category,
    priority: input.priority,
    completed: false,
    createdAt: now,
    updatedAt: now,
    completedAt: null,
  }
}

export function applyNoteUpdate(note: Note, input: NoteUpdateInput, now: Date = new Date()): Note {
  const updatedAt = now.toISOString()
  const completed = input.completed ?? note.completed
  let completedAt = note.completedAt

  if (input.completed !== undefined && input.completed !== note.completed) {
    completedAt = input.completed ? updatedAt : null
  }

  return {
    ...note,
    title: input.title ?? note.title,
    body: input.body ?? note.body,
    category: input.category ?? note.category,
    priority: input.priority ?? note.priority,
    completed,
    completedAt,
    updatedAt,
  }
}
