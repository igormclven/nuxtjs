import { z } from 'zod'
import { NOTE_CATEGORIES, NOTE_PRIORITIES, NOTE_STATUSES } from '#shared/schemas/note'
import { queryNotes } from '#shared/utils/note-query'

/**
 * Registers the notes tools exposed to browser agents through WebMCP (experimental).
 * All tools go through the Pinia store so they respect the localStorage state.
 */
export function useNotesAgentTools(): void {
  const { t } = useI18n()
  const store = useNotesStore()

  const searchNotesTool = defineAgentTool({
    name: 'search_notes',
    description: t('agent.tools.search.description'),
    input: z.object({
      query: z.string().trim().max(100).optional().describe(t('agent.tools.search.query')),
      status: z.enum(NOTE_STATUSES).optional().describe(t('agent.tools.search.status')),
      category: z.enum(NOTE_CATEGORIES).optional().describe(t('agent.tools.search.category')),
      priority: z.enum(NOTE_PRIORITIES).optional().describe(t('agent.tools.search.priority')),
    }),
    annotations: { readOnlyHint: true },
    execute: async (input) => {
      await store.init()
      const notes = queryNotes(store.notes, {
        q: input.query,
        status: input.status ?? 'all',
        category: input.category,
        priority: input.priority,
        sort: 'recent',
      })

      return {
        count: notes.length,
        notes: notes.slice(0, 20).map((note) => ({
          id: note.id,
          title: note.title,
          completed: note.completed,
          category: note.category,
          priority: note.priority,
          updatedAt: note.updatedAt,
        })),
      }
    },
  })

  const getNotesStatsTool = defineAgentTool({
    name: 'get_notes_stats',
    description: t('agent.tools.stats.description'),
    annotations: { readOnlyHint: true },
    execute: async () => {
      await store.init()
      const stats = store.stats

      return {
        total: stats.total,
        active: stats.active,
        completed: stats.completed,
        completionRate: stats.completionRate,
        byCategory: stats.byCategory.map((item) => ({
          category: item.category,
          total: item.total,
          completed: item.completed,
        })),
        byPriority: stats.byPriority.map((item) => ({
          priority: item.priority,
          total: item.total,
          completed: item.completed,
        })),
      }
    },
  })

  const toggleNoteTool = defineAgentTool({
    name: 'toggle_note_completed',
    description: t('agent.tools.toggle.description'),
    input: z.object({
      id: z.uuid().describe(t('agent.tools.toggle.id')),
    }),
    execute: async ({ id }) => {
      await store.init()
      const existing = store.notes.find((note) => note.id === id)
      if (!existing) {
        return { ok: false, error: 'NOTE_NOT_FOUND' }
      }

      const updated = await store.toggleCompleted(id)
      return {
        ok: true,
        note: {
          id: updated.id,
          title: updated.title,
          completed: updated.completed,
        },
      }
    },
  })

  useAgentTool(searchNotesTool)
  useAgentTool(getNotesStatsTool)
  useAgentTool(toggleNoteTool)
}
