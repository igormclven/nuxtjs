<script setup lang="ts">
import { computed } from 'vue'
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

const { t } = useI18n()
const localePath = useLocalePath()

const statusCode = computed(() => props.error?.statusCode ?? 500)
const isNotFound = computed(() => statusCode.value === 404)
const title = computed(() => (isNotFound.value ? t('errors.404Title') : t('errors.500Title')))
const description = computed(() =>
  isNotFound.value ? t('errors.404Description') : t('errors.500Description'),
)

useHead({
  title: () => `${statusCode.value} · ${title.value}`,
})

useSeoMeta({
  robots: 'noindex',
})

function goHome(): void {
  void clearError({ redirect: localePath('/') })
}
</script>

<template>
  <UApp>
    <div class="flex min-h-screen items-center justify-center bg-default p-6">
      <UError
        :error="{ statusCode, statusMessage: title, message: description }"
        :clear="false"
        class="w-full max-w-xl"
      >
        <template #links>
          <UButton
            size="lg"
            color="primary"
            icon="i-lucide-house"
            :label="t('errors.backHome')"
            @click="goHome"
          />
        </template>
      </UError>
    </div>
  </UApp>
</template>
