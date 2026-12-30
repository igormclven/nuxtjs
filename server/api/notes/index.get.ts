import { defineHandler, getValidatedQuery } from 'nuxt/server'
import type { Note } from '../../../shared/schemas/note'
import { noteQuerySchema } from '../../../shared/schemas/note'
import { notesRepository } from '../../utils/notes-repository'

export default defineHandler(async (event): Promise<Note[]> => {
  const query = await getValidatedQuery(event, noteQuerySchema)
  return notesRepository.list(query)
})
