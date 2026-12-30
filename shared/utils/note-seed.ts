import type { Note, NoteCategory, NotePriority } from '../schemas/note'

const DAY_MS = 24 * 60 * 60 * 1000

interface SeedNote {
  id: string
  title: string
  body: string
  category: NoteCategory
  priority: NotePriority
  createdDaysAgo: number
  completedDaysAgo?: number
}

const SEED_NOTES: SeedNote[] = [
  {
    id: '0b6f3a1e-3a1c-4d38-9f4c-1a2b3c4d5e01',
    title: 'Preparar la demo de Nuxt',
    body: 'Repasar el flujo de creación de notas, los filtros y los gráficos del resumen antes de enseñar el starter.',
    category: 'work',
    priority: 'high',
    createdDaysAgo: 0.2,
  },
  {
    id: '0b6f3a1e-3a1c-4d38-9f4c-1a2b3c4d5e02',
    title: 'Repasar la guía de arquitectura',
    body: 'Entender cómo se conectan Pinia, la API de Nitro y el espejo en localStorage.',
    category: 'study',
    priority: 'medium',
    createdDaysAgo: 1.1,
    completedDaysAgo: 0.7,
  },
  {
    id: '0b6f3a1e-3a1c-4d38-9f4c-1a2b3c4d5e03',
    title: 'Ideas para la landing',
    body: 'Probar una sección con los gráficos del resumen y otra con las features del stack.',
    category: 'ideas',
    priority: 'low',
    createdDaysAgo: 1.9,
  },
  {
    id: '0b6f3a1e-3a1c-4d38-9f4c-1a2b3c4d5e04',
    title: 'Comprar café',
    body: 'Grano de origen, molienda media para la cafetera de casa.',
    category: 'personal',
    priority: 'low',
    createdDaysAgo: 2.4,
    completedDaysAgo: 2.1,
  },
  {
    id: '0b6f3a1e-3a1c-4d38-9f4c-1a2b3c4d5e05',
    title: 'Revisar el roadmap del trimestre',
    body: 'Priorizar las tareas del equipo y dejar claros los objetivos de la demo.',
    category: 'work',
    priority: 'high',
    createdDaysAgo: 3.3,
    completedDaysAgo: 2.8,
  },
  {
    id: '0b6f3a1e-3a1c-4d38-9f4c-1a2b3c4d5e06',
    title: 'Leer sobre WebMCP',
    body: 'Explorar cómo exponer acciones de la app a agentes del navegador con las herramientas de Nuxt 4.7.',
    category: 'study',
    priority: 'medium',
    createdDaysAgo: 4.2,
  },
  {
    id: '0b6f3a1e-3a1c-4d38-9f4c-1a2b3c4d5e07',
    title: 'Llamar al equipo de diseño',
    body: 'Cerrar los últimos detalles de la paleta y revisar el modo oscuro.',
    category: 'work',
    priority: 'medium',
    createdDaysAgo: 5.1,
    completedDaysAgo: 4.6,
  },
  {
    id: '0b6f3a1e-3a1c-4d38-9f4c-1a2b3c4d5e08',
    title: 'Apuntar ideas del podcast',
    body: 'Temas pendientes: starter reutilizable, PWA y render híbrido con Nuxt.',
    category: 'ideas',
    priority: 'medium',
    createdDaysAgo: 6.1,
    completedDaysAgo: 5.3,
  },
  {
    id: '0b6f3a1e-3a1c-4d38-9f4c-1a2b3c4d5e09',
    title: 'Organizar la semana',
    body: 'Bloques de foco por la mañana y tardes para pruebas.',
    category: 'personal',
    priority: 'medium',
    createdDaysAgo: 8.2,
    completedDaysAgo: 7.9,
  },
]

export function createSeedNotes(now: Date = new Date()): Note[] {
  const base = now.getTime()

  return SEED_NOTES.map((seed) => {
    const createdAt = new Date(base - seed.createdDaysAgo * DAY_MS)
    const completedAt =
      seed.completedDaysAgo === undefined ? null : new Date(base - seed.completedDaysAgo * DAY_MS)
    const updatedAt = completedAt ?? createdAt

    return {
      id: seed.id,
      title: seed.title,
      body: seed.body,
      category: seed.category,
      priority: seed.priority,
      completed: completedAt !== null,
      createdAt: createdAt.toISOString(),
      updatedAt: updatedAt.toISOString(),
      completedAt: completedAt ? completedAt.toISOString() : null,
    }
  })
}
