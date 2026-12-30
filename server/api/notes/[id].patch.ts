import { defineHandler, readValidatedBody } from 'nuxt/server'
import type { Note } from '../../../shared/schemas/note'
import { noteUpdateSchema } from '../../../shared/schemas/note'
import { noteNotFoundError, requireNoteId } from '../../utils/api'
import { notesRepository } from '../../utils/notes-repository'

export default defineHandler(async (event): Promise<Note> => {
  const id = requireNoteId(event)
  const input = await readValidatedBody(event, noteUpdateSchema)
  const note = notesRepository.update(id, input)
  if (!note) throw noteNotFoundError(id)
  return note
})
