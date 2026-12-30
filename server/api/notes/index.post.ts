import { defineHandler, readValidatedBody, setResponseStatus } from 'nuxt/server'
import type { Note } from '../../../shared/schemas/note'
import { noteCreateSchema } from '../../../shared/schemas/note'
import { notesRepository } from '../../utils/notes-repository'

export default defineHandler(async (event): Promise<Note> => {
  const input = await readValidatedBody(event, noteCreateSchema)
  const note = notesRepository.create(input)
  setResponseStatus(event, 201)
  return note
})
