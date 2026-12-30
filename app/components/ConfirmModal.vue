<script setup lang="ts">
const open = defineModel<boolean>('open', { default: false })

withDefaults(
  defineProps<{
    title: string
    description: string
    confirmLabel: string
    loading?: boolean
    color?: 'error' | 'primary' | 'warning'
  }>(),
  {
    loading: false,
    color: 'error',
  },
)

const emit = defineEmits<{
  confirm: []
}>()

const { t } = useI18n()

function confirm(): void {
  emit('confirm')
}
</script>

<template>
  <UModal v-model:open="open" :title="title" :description="description" :dismissible="!loading">
    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton
          color="neutral"
          variant="ghost"
          :label="t('common.cancel')"
          :disabled="loading"
          @click="open = false"
        />
        <UButton :color="color" :loading="loading" :label="confirmLabel" @click="confirm" />
      </div>
    </template>
  </UModal>
</template>
