<script setup lang="ts">
import { computed } from 'vue'

const { t } = useI18n()
const localePath = useLocalePath()

const navItems = computed(() => [
  { label: t('nav.home'), icon: 'i-lucide-layout-dashboard', to: localePath('/') },
  { label: t('nav.notes'), icon: 'i-lucide-notebook-pen', to: localePath('/notas') },
  { label: t('nav.docs'), icon: 'i-lucide-book-open', to: localePath('/docs') },
])
</script>

<template>
  <UHeader :title="t('app.name')" :to="localePath('/')" mode="slideover">
    <template #title>
      <span class="flex items-center gap-2">
        <span class="flex size-8 items-center justify-center rounded-lg bg-primary text-inverted">
          <UIcon name="i-lucide-notebook-pen" class="size-5" />
        </span>
        <span class="text-base font-bold text-highlighted">{{ t('app.name') }}</span>
      </span>
    </template>

    <UNavigationMenu :items="navItems" :aria-label="t('nav.primary')" />

    <template #right>
      <div class="flex items-center gap-1">
        <LocaleSwitcher />
        <UColorModeButton :aria-label="t('theme.toggle')" />
      </div>
    </template>

    <template #content>
      <UNavigationMenu :items="navItems" orientation="vertical" :aria-label="t('nav.primary')" />
    </template>
  </UHeader>
</template>
