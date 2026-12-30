import { z } from 'zod'

export const NOTE_CATEGORIES = ['work', 'personal', 'ideas', 'study'] as const
export const NOTE_PRIORITIES = ['low', 'medium', 'high'] as const
export const NOTE_STATUSES = ['all', 'active', 'completed'] as const
export const NOTE_SORTS = ['recent', 'oldest', 'title', 'priority'] as const

export type NoteCategory = (typeof NOTE_CATEGORIES)[number]
export type NotePriority = (typeof NOTE_PRIORITIES)[number]
export type NoteStatus = (typeof NOTE_STATUSES)[number]
export type NoteSort = (typeof NOTE_SORTS)[number]

export const noteIdSchema = z.uuid()

export const noteSchema = z.object({
  id: noteIdSchema,
  title: z.string(),
  body: z.string(),
  category: z.enum(NOTE_CATEGORIES),
  priority: z.enum(NOTE_PRIORITIES),
  completed: z.boolean(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  completedAt: z.iso.datetime().nullable(),
})

export const noteListSchema = z.array(noteSchema)

export type Note = z.infer<typeof noteSchema>

export interface NoteValidationMessages {
  titleMin?: string
  titleMax?: string
  bodyMax?: string
  category?: string
  priority?: string
  updateEmpty?: string
  queryTooLong?: string
}

const DEFAULT_MESSAGES = {
  titleMin: 'Title must be at least 3 characters long.',
  titleMax: 'Title must be at most 80 characters long.',
  bodyMax: 'Body must be at most 2000 characters long.',
  category: 'Category is not valid.',
  priority: 'Priority is not valid.',
  updateEmpty: 'At least one field is required.',
  queryTooLong: 'Search query must be at most 100 characters long.',
} as const

function resolveMessages(messages: NoteValidationMessages = {}) {
  return { ...DEFAULT_MESSAGES, ...messages }
}

export function createNoteFormSchema(messages: NoteValidationMessages = {}) {
  const m = resolveMessages(messages)

  return z.object({
    title: z.string().trim().min(3, { message: m.titleMin }).max(80, { message: m.titleMax }),
    body: z.string().trim().max(2000, { message: m.bodyMax }).default(''),
    category: z.enum(NOTE_CATEGORIES, { message: m.category }),
    priority: z.enum(NOTE_PRIORITIES, { message: m.priority }),
  })
}

export function createNoteCreateSchema(messages: NoteValidationMessages = {}) {
  const m = resolveMessages(messages)

  return z.object({
    title: z.string().trim().min(3, { message: m.titleMin }).max(80, { message: m.titleMax }),
    body: z.string().trim().max(2000, { message: m.bodyMax }).default(''),
    category: z.enum(NOTE_CATEGORIES, { message: m.category }),
    priority: z.enum(NOTE_PRIORITIES, { message: m.priority }).default('medium'),
  })
}

export function createNoteUpdateSchema(messages: NoteValidationMessages = {}) {
  const m = resolveMessages(messages)

  return z
    .object({
      title: z
        .string()
        .trim()
        .min(3, { message: m.titleMin })
        .max(80, { message: m.titleMax })
        .optional(),
      body: z.string().trim().max(2000, { message: m.bodyMax }).optional(),
      category: z.enum(NOTE_CATEGORIES, { message: m.category }).optional(),
      priority: z.enum(NOTE_PRIORITIES, { message: m.priority }).optional(),
      completed: z.boolean().optional(),
    })
    .refine((value) => Object.values(value).some((field) => field !== undefined), {
      message: m.updateEmpty,
    })
}

export function createNoteQuerySchema(messages: NoteValidationMessages = {}) {
  const m = resolveMessages(messages)

  return z.object({
    q: z.string().trim().max(100, { message: m.queryTooLong }).optional(),
    status: z.enum(NOTE_STATUSES).default('all'),
    category: z.enum(NOTE_CATEGORIES).optional(),
    priority: z.enum(NOTE_PRIORITIES).optional(),
    sort: z.enum(NOTE_SORTS).default('recent'),
  })
}

export const noteCreateSchema = createNoteCreateSchema()
export const noteUpdateSchema = createNoteUpdateSchema()
export const noteQuerySchema = createNoteQuerySchema()

export type NoteCreateInput = z.infer<typeof noteCreateSchema>
export type NoteUpdateInput = z.infer<typeof noteUpdateSchema>
export type NoteQuery = z.infer<typeof noteQuerySchema>
export type NoteFormInput = z.input<ReturnType<typeof createNoteFormSchema>>
export type NoteFormValues = z.output<ReturnType<typeof createNoteFormSchema>>
export type NoteFormPayload = NoteFormValues & { completed: boolean }
