import { defineHandler } from 'nuxt/server'
import type { Note } from '../../../shared/schemas/note'
import { noteNotFoundError, requireNoteId } from '../../utils/api'
import { notesRepository } from '../../utils/notes-repository'

export default defineHandler((event): Note => {
  const id = requireNoteId(event)
  const note = notesRepository.get(id)
  if (!note) throw noteNotFoundError(id)
  return note
})
