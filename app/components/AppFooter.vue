<script setup lang="ts">
import { computed } from 'vue'

const { t } = useI18n()
const localePath = useLocalePath()
const year = new Date().getFullYear()

const links = computed(() => [
  { label: t('nav.home'), to: localePath('/') },
  { label: t('nav.notes'), to: localePath('/notas') },
  { label: t('nav.docs'), to: localePath('/docs') },
])
</script>

<template>
  <UFooter class="mt-16 border-t border-default bg-elevated/30">
    <template #top>
      <UContainer>
        <div class="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div class="space-y-3 sm:col-span-2">
            <div class="flex items-center gap-2">
              <span
                class="flex size-8 items-center justify-center rounded-lg bg-primary text-inverted"
              >
                <UIcon name="i-lucide-notebook-pen" class="size-5" />
              </span>
              <span class="font-bold text-highlighted">{{ t('app.name') }}</span>
            </div>
            <p class="max-w-md text-sm text-muted">{{ t('footer.tagline') }}</p>
          </div>

          <div class="space-y-2">
            <p class="text-sm font-semibold text-highlighted">{{ t('footer.explore') }}</p>
            <ul class="space-y-1.5 text-sm">
              <li v-for="link in links" :key="link.to">
                <ULink :to="link.to" class="text-muted hover:text-primary">{{ link.label }}</ULink>
              </li>
            </ul>
          </div>

          <div class="space-y-2">
            <p class="text-sm font-semibold text-highlighted">{{ t('footer.resources') }}</p>
            <ul class="space-y-1.5 text-sm">
              <li>
                <ULink :to="localePath('/docs')" class="text-muted hover:text-primary">
                  {{ t('nav.docs') }}
                </ULink>
              </li>
            </ul>
            <p class="pt-1 text-xs text-muted">{{ t('footer.demo') }}</p>
          </div>
        </div>
      </UContainer>
    </template>

    <template #left>
      <p class="text-xs text-muted">© {{ year }} Nuxt Notes</p>
    </template>

    <template #right>
      <div class="flex flex-wrap items-center justify-center gap-1.5">
        <UBadge label="Nuxt 4.7" color="primary" variant="subtle" size="sm" />
        <UBadge label="Nitro v3" color="info" variant="subtle" size="sm" />
        <UBadge label="PWA" color="success" variant="subtle" size="sm" />
      </div>
    </template>
  </UFooter>
</template>
