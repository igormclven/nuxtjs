<script setup lang="ts">
import { computed } from 'vue'
import type { NoteStats } from '#shared/utils/note-stats'

const props = defineProps<{
  stats: NoteStats
}>()

const { t } = useI18n()

const cards = computed(() => [
  {
    label: t('home.stats.total'),
    value: String(props.stats.total),
    icon: 'i-lucide-notebook',
    classes: 'bg-primary/10 text-primary',
  },
  {
    label: t('home.stats.active'),
    value: String(props.stats.active),
    icon: 'i-lucide-circle-dashed',
    classes: 'bg-warning/10 text-warning',
  },
  {
    label: t('home.stats.completed'),
    value: String(props.stats.completed),
    icon: 'i-lucide-circle-check-big',
    classes: 'bg-success/10 text-success',
  },
  {
    label: t('home.stats.rate'),
    value: `${props.stats.completionRate}%`,
    icon: 'i-lucide-gauge',
    classes: 'bg-info/10 text-info',
  },
])
</script>

<template>
  <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
    <UCard v-for="card in cards" :key="card.label" :ui="{ body: 'p-4 sm:p-5' }">
      <div class="flex items-start justify-between gap-3">
        <div class="min-w-0 space-y-1">
          <p class="truncate text-xs font-medium uppercase tracking-wide text-muted">
            {{ card.label }}
          </p>
          <p class="text-2xl font-bold text-highlighted">
            {{ card.value }}
          </p>
        </div>
        <span
          class="flex size-10 shrink-0 items-center justify-center rounded-lg"
          :class="card.classes"
        >
          <UIcon :name="card.icon" class="size-5" />
        </span>
      </div>
    </UCard>
  </div>
</template>
