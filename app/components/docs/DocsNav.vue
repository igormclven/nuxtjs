<script setup lang="ts">
import { computed } from 'vue'

export interface DocsNavItem {
  title: string
  path: string
  description?: string
  order?: number
}

const props = defineProps<{
  items: DocsNavItem[]
}>()

const { t } = useI18n()
const route = useRoute()
const localePath = useLocalePath()

const links = computed(() =>
  props.items.map((item) => {
    const to = localePath(item.path)
    const active = route.path === to || route.path === `${to}/`
    return { ...item, to, active }
  }),
)
</script>

<template>
  <nav :aria-label="t('docs.breadcrumb')" class="space-y-1">
    <NuxtLink
      v-for="item in links"
      :key="item.to"
      :to="item.to"
      class="block rounded-lg px-3 py-2 text-sm transition-colors"
      :class="
        item.active
          ? 'bg-primary/10 font-medium text-primary'
          : 'text-muted hover:bg-elevated hover:text-highlighted'
      "
      :aria-current="item.active ? 'page' : undefined"
    >
      {{ item.title }}
    </NuxtLink>
  </nav>
</template>
