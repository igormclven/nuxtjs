<script setup lang="ts">
export interface DocsTocLink {
  id: string
  text: string
  depth?: number
  children?: DocsTocLink[]
}

defineProps<{
  links: DocsTocLink[]
}>()

const { t } = useI18n()
</script>

<template>
  <nav :aria-label="t('docs.toc')" class="space-y-2">
    <p class="text-xs font-semibold uppercase tracking-wide text-dimmed">
      {{ t('docs.toc') }}
    </p>
    <ul class="space-y-1.5 border-l border-default">
      <li v-for="link in links" :key="link.id">
        <a
          :href="`#${link.id}`"
          class="-ml-px block border-l border-transparent pl-3 text-sm text-muted transition-colors hover:border-primary hover:text-primary"
        >
          {{ link.text }}
        </a>
        <ul v-if="link.children?.length" class="mt-1.5 space-y-1.5">
          <li v-for="child in link.children" :key="child.id">
            <a
              :href="`#${child.id}`"
              class="-ml-px block border-l border-transparent pl-6 text-sm text-muted transition-colors hover:border-primary hover:text-primary"
            >
              {{ child.text }}
            </a>
          </li>
        </ul>
      </li>
    </ul>
  </nav>
</template>
