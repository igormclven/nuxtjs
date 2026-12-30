<script setup lang="ts">
export interface DocsPagerItem {
  title: string
  path: string
}

defineProps<{
  previous?: DocsPagerItem | null
  next?: DocsPagerItem | null
}>()

const { t } = useI18n()
const localePath = useLocalePath()
</script>

<template>
  <nav v-if="previous || next" class="grid gap-4 sm:grid-cols-2" :aria-label="t('docs.breadcrumb')">
    <NuxtLink
      v-if="previous"
      :to="localePath(previous.path)"
      class="group flex flex-col gap-1 rounded-lg border border-default p-4 transition-colors hover:border-primary/50 hover:bg-elevated/50"
    >
      <span class="flex items-center gap-1 text-xs text-muted">
        <UIcon name="i-lucide-arrow-left" class="size-3.5" />
        {{ t('docs.previous') }}
      </span>
      <span class="font-medium text-highlighted group-hover:text-primary">{{
        previous.title
      }}</span>
    </NuxtLink>
    <span v-else class="hidden sm:block" />

    <NuxtLink
      v-if="next"
      :to="localePath(next.path)"
      class="group flex flex-col gap-1 rounded-lg border border-default p-4 text-right transition-colors hover:border-primary/50 hover:bg-elevated/50 sm:col-start-2"
    >
      <span class="flex items-center justify-end gap-1 text-xs text-muted">
        {{ t('docs.next') }}
        <UIcon name="i-lucide-arrow-right" class="size-3.5" />
      </span>
      <span class="font-medium text-highlighted group-hover:text-primary">{{ next.title }}</span>
    </NuxtLink>
  </nav>
</template>
