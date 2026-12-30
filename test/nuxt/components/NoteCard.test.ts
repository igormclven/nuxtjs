import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import NoteCard from '../../../app/components/notes/NoteCard.vue'
import type { Note } from '../../../shared/schemas/note'

const note: Note = {
  id: '0b6f3a1e-3a1c-4d38-9f4c-1a2b3c4d5e01',
  title: 'Preparar la demo',
  body: 'Repasar el flujo de creación de notas.',
  category: 'work',
  priority: 'high',
  completed: false,
  createdAt: '2026-12-20T10:00:00.000Z',
  updatedAt: '2026-12-21T10:00:00.000Z',
  completedAt: null,
}

describe('NoteCard', () => {
  it('renders the note title, body and detail link', async () => {
    const wrapper = await mountSuspended(NoteCard, { props: { note } })

    expect(wrapper.text()).toContain('Preparar la demo')
    expect(wrapper.text()).toContain('Repasar el flujo de creación de notas.')

    const links = wrapper.findAll('a')
    expect(links.some((link) => link.attributes('href')?.endsWith(`/notas/${note.id}`))).toBe(true)
  })

  it('emits toggle with the note id', async () => {
    const wrapper = await mountSuspended(NoteCard, { props: { note } })
    const toggle = wrapper.find('[data-testid="note-toggle"]')

    expect(toggle.attributes('aria-pressed')).toBe('false')
    await toggle.trigger('click')

    expect(wrapper.emitted('toggle')).toEqual([[note.id]])
  })

  it('reflects the completed state', async () => {
    const wrapper = await mountSuspended(NoteCard, {
      props: {
        note: {
          ...note,
          completed: true,
          completedAt: '2026-12-22T10:00:00.000Z',
        },
      },
    })

    expect(wrapper.find('[data-testid="note-toggle"]').attributes('aria-pressed')).toBe('true')
  })

  it('emits delete with the note', async () => {
    const wrapper = await mountSuspended(NoteCard, { props: { note } })

    await wrapper.find('[data-testid="note-delete"]').trigger('click')

    expect(wrapper.emitted('delete')?.[0]?.[0]).toMatchObject({ id: note.id, title: note.title })
  })
})
