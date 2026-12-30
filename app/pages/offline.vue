<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()

definePageMeta({
  layout: false,
})

useSeoMeta({
  title: () => t('pwa.offlineTitle'),
  robots: 'noindex, nofollow',
})
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-default p-6">
    <UEmpty
      icon="i-lucide-wifi-off"
      :title="t('pwa.offlineTitle')"
      :description="t('pwa.offlineDescription')"
      variant="naked"
      class="max-w-lg"
    >
      <template #actions>
        <UButton
          :to="localePath('/')"
          icon="i-lucide-house"
          color="primary"
          :label="t('pwa.backHome')"
        />
      </template>
    </UEmpty>
  </div>
</template>
