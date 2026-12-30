import { defineHandler, setResponseStatus } from 'nuxt/server'
import { noteNotFoundError, requireNoteId } from '../../utils/api'
import { notesRepository } from '../../utils/notes-repository'

export default defineHandler((event): null => {
  const id = requireNoteId(event)
  const removed = notesRepository.remove(id)
  if (!removed) throw noteNotFoundError(id)
  setResponseStatus(event, 204)
  return null
})
