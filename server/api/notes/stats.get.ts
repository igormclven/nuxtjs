import { defineHandler } from 'nuxt/server'
import type { NoteStats } from '../../../shared/utils/note-stats'
import { computeNoteStats } from '../../../shared/utils/note-stats'
import { notesRepository } from '../../utils/notes-repository'

export default defineHandler((): NoteStats => {
  return computeNoteStats(notesRepository.list())
})
