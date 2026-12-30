import type { Note, NoteCreateInput, NoteQuery, NoteUpdateInput } from '../../shared/schemas/note'
import { applyNoteUpdate, createNoteEntity } from '../../shared/utils/note-entity'
import { queryNotes, sortNotes } from '../../shared/utils/note-query'
import { createSeedNotes } from '../../shared/utils/note-seed'

export interface NotesRepository {
  list(query?: NoteQuery): Note[]
  get(id: string): Note | undefined
  create(input: NoteCreateInput): Note
  update(id: string, input: NoteUpdateInput): Note | undefined
  remove(id: string): boolean
  reset(): Note[]
}

export class InMemoryNotesRepository implements NotesRepository {
  private readonly notes = new Map<string, Note>()

  constructor(private readonly seed: () => Note[] = () => createSeedNotes()) {
    this.reset()
  }

  list(query?: NoteQuery): Note[] {
    const all = [...this.notes.values()]
    const result = query ? queryNotes(all, query) : sortNotes(all, 'recent')
    return result.map((note) => ({ ...note }))
  }

  get(id: string): Note | undefined {
    const note = this.notes.get(id)
    return note ? { ...note } : undefined
  }

  create(input: NoteCreateInput): Note {
    const note = createNoteEntity(input)
    this.notes.set(note.id, note)
    return { ...note }
  }

  update(id: string, input: NoteUpdateInput): Note | undefined {
    const current = this.notes.get(id)
    if (!current) return undefined

    const updated = applyNoteUpdate(current, input)
    this.notes.set(id, updated)
    return { ...updated }
  }

  remove(id: string): boolean {
    return this.notes.delete(id)
  }

  reset(): Note[] {
    this.notes.clear()
    for (const note of this.seed()) {
      this.notes.set(note.id, { ...note })
    }
    return this.list()
  }
}

export const notesRepository = new InMemoryNotesRepository()
