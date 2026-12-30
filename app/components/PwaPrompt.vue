<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'

const { t } = useI18n()
const nuxtApp = useNuxtApp()
const toast = useToast()

const pwa = computed(() => nuxtApp.$pwa)
const mounted = ref(false)

onMounted(() => {
  mounted.value = true
})

watch(
  () => pwa.value?.needRefresh,
  (needRefresh) => {
    if (!needRefresh) return
    toast.add({
      id: 'pwa-update',
      title: t('pwa.updateAvailable'),
      description: t('pwa.updateDescription'),
      color: 'primary',
      icon: 'i-lucide-refresh-cw',
      duration: 0,
      actions: [
        {
          label: t('pwa.reload'),
          color: 'primary',
          onClick: () => {
            void pwa.value?.updateServiceWorker(true)
          },
        },
      ],
    })
  },
  { immediate: true },
)

watch(
  () => pwa.value?.offlineReady,
  (offlineReady) => {
    if (!offlineReady) return
    toast.add({
      id: 'pwa-offline-ready',
      title: t('pwa.offlineReady'),
      description: t('pwa.offlineDescription'),
      color: 'success',
      icon: 'i-lucide-cloud-off',
      duration: 6000,
    })
  },
  { immediate: true },
)

async function install(): Promise<void> {
  await pwa.value?.install()
}

function dismissInstall(): void {
  pwa.value?.cancelInstall()
}
</script>

<template>
  <ClientOnly v-if="mounted">
    <div
      v-if="pwa?.showInstallPrompt && !pwa?.isPWAInstalled"
      class="fixed bottom-4 left-4 z-40 flex items-center gap-2 rounded-lg border border-default bg-default p-2 shadow-lg"
    >
      <UButton
        icon="i-lucide-download"
        :label="t('pwa.install')"
        color="primary"
        size="sm"
        @click="install"
      />
      <UButton
        icon="i-lucide-x"
        color="neutral"
        variant="ghost"
        size="sm"
        :aria-label="t('pwa.dismiss')"
        @click="dismissInstall"
      />
    </div>
  </ClientOnly>
</template>
