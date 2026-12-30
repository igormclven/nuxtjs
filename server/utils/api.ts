import type { RequestEvent } from 'nuxt/server'
import { createError, getRouterParam } from 'nuxt/server'
import { noteIdSchema } from '../../shared/schemas/note'

export function requireNoteId(event: Pick<RequestEvent, 'context'>): string {
  const parsed = noteIdSchema.safeParse(getRouterParam(event, 'id'))

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid note id',
      data: { code: 'VALIDATION', issues: parsed.error.issues },
    })
  }

  return parsed.data
}

export function noteNotFoundError(id: string) {
  return createError({
    statusCode: 404,
    statusMessage: 'Note not found',
    data: { code: 'NOTE_NOT_FOUND', id },
  })
}
