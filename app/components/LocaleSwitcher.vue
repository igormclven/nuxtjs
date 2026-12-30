<script setup lang="ts">
import { computed } from 'vue'

const { t, locale, locales } = useI18n()
const route = useRoute()
const switchLocalePath = useSwitchLocalePath()

const items = computed(() =>
  locales.value.map((item) => ({
    code: item.code,
    label: item.name ?? item.code,
    short: item.code.toUpperCase(),
    to: getLocalizedRoutePath(item.code, route.path, switchLocalePath(item.code)),
  })),
)
</script>

<template>
  <fieldset class="m-0 flex items-center gap-0.5 border-0 p-0" :aria-label="t('locale.label')">
    <UButton
      v-for="item in items"
      :key="item.code"
      :to="item.to"
      :locale="false"
      :label="item.short"
      :aria-label="item.label"
      :aria-current="locale === item.code ? 'true' : undefined"
      :color="locale === item.code ? 'primary' : 'neutral'"
      :variant="locale === item.code ? 'soft' : 'ghost'"
      size="xs"
      class="min-w-9 justify-center"
    />
  </fieldset>
</template>
