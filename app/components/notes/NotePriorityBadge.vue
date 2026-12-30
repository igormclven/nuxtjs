<script setup lang="ts">
import { computed } from 'vue'
import type { NotePriority } from '#shared/schemas/note'

const props = defineProps<{
  priority: NotePriority
}>()

const { t } = useI18n()

const color = computed(() => {
  switch (props.priority) {
    case 'high':
      return 'warning' as const
    case 'medium':
      return 'info' as const
    default:
      return 'neutral' as const
  }
})
</script>

<template>
  <UBadge
    :label="t(`notes.priorities.${priority}`)"
    :color="color"
    variant="subtle"
    size="sm"
    icon="i-lucide-flag"
  />
</template>
