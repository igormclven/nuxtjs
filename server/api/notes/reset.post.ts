import { defineHandler } from 'nuxt/server'
import type { Note } from '../../../shared/schemas/note'
import { notesRepository } from '../../utils/notes-repository'

export default defineHandler((): Note[] => {
  return notesRepository.reset()
})
