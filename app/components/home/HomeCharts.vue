<script setup lang="ts">
import { computed } from 'vue'
import type { NoteStats } from '#shared/utils/note-stats'

const props = defineProps<{
  stats: NoteStats
}>()

const { t, locale } = useI18n()

const hasNotes = computed(() => props.stats.total > 0)

const statusData = computed(() => [
  { label: t('home.charts.completed'), value: props.stats.completed },
  { label: t('home.charts.pending'), value: props.stats.active },
])

const categoryData = computed(() =>
  props.stats.byCategory.map((item) => ({
    category: t(`notes.categories.${item.category}`),
    completed: item.completed,
    active: item.active,
  })),
)

const categorySeries = computed(() => [
  { key: 'completed' as const, label: t('home.charts.completed'), color: 'success' },
  { key: 'active' as const, label: t('home.charts.pending'), color: 'neutral' },
])

const activityData = computed(() =>
  props.stats.activity.map((point) => ({
    day: formatDayLabel(point.date, locale.value),
    created: point.created,
    completed: point.completed,
  })),
)

const activitySeries = computed(() => [
  { key: 'created' as const, label: t('home.charts.created'), color: 'info' },
  { key: 'completed' as const, label: t('home.charts.completedSeries'), color: 'success' },
])

const hasActivity = computed(() =>
  props.stats.activity.some((point) => point.created > 0 || point.completed > 0),
)
const numberFormat = (value: number) => String(value)
</script>

<template>
  <section class="space-y-4">
    <div class="space-y-1">
      <h2 class="text-xl font-bold text-highlighted">{{ t('home.charts.title') }}</h2>
      <p class="text-sm text-muted">{{ t('home.charts.subtitle') }}</p>
    </div>

    <div class="grid gap-4 lg:grid-cols-5">
      <UCard class="lg:col-span-2" :ui="{ body: 'p-4 sm:p-5' }">
        <div class="space-y-1">
          <h3 class="font-semibold text-highlighted">{{ t('home.charts.status') }}</h3>
          <p class="text-xs text-muted">{{ t('home.charts.statusSubtitle') }}</p>
        </div>
        <div class="mt-4">
          <UChart
            v-if="hasNotes"
            type="donut"
            :data="statusData"
            index="label"
            :categories="['value']"
            :colors="['success', 'neutral']"
            :height="230"
            :thickness="26"
            :format="numberFormat"
            :aria-label="t('home.charts.statusAria')"
          >
            <template #center>
              <div class="text-center">
                <p class="text-2xl font-bold text-highlighted">{{ stats.completionRate }}%</p>
                <p class="text-xs text-muted">{{ t('home.stats.rate') }}</p>
              </div>
            </template>
          </UChart>
          <p
            v-else
            class="flex h-[230px] items-center justify-center text-center text-sm text-muted"
          >
            {{ t('home.charts.noData') }}
          </p>
        </div>
      </UCard>

      <UCard class="lg:col-span-3" :ui="{ body: 'p-4 sm:p-5' }">
        <div class="space-y-1">
          <h3 class="font-semibold text-highlighted">{{ t('home.charts.category') }}</h3>
          <p class="text-xs text-muted">{{ t('home.charts.categorySubtitle') }}</p>
        </div>
        <div class="mt-4">
          <UChart
            v-if="hasNotes"
            type="bar"
            stacked
            :data="categoryData"
            index="category"
            :categories="categorySeries"
            :height="230"
            :format="numberFormat"
            :aria-label="t('home.charts.categoryAria')"
          />
          <p
            v-else
            class="flex h-[230px] items-center justify-center text-center text-sm text-muted"
          >
            {{ t('home.charts.noData') }}
          </p>
        </div>
      </UCard>

      <UCard class="lg:col-span-5" :ui="{ body: 'p-4 sm:p-5' }">
        <div class="space-y-1">
          <h3 class="font-semibold text-highlighted">{{ t('home.charts.activity') }}</h3>
          <p class="text-xs text-muted">{{ t('home.charts.activitySubtitle') }}</p>
        </div>
        <div class="mt-4">
          <UChart
            v-if="hasActivity"
            type="area"
            curve="monotone"
            :data="activityData"
            index="day"
            :categories="activitySeries"
            :height="260"
            :format="numberFormat"
            :aria-label="t('home.charts.activityAria')"
          />
          <p
            v-else
            class="flex h-[260px] items-center justify-center text-center text-sm text-muted"
          >
            {{ t('home.charts.noData') }}
          </p>
        </div>
      </UCard>
    </div>
  </section>
</template>
