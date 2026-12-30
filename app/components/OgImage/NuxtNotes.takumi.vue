<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string
    description?: string
  }>(),
  {
    title: 'Nuxt Notes',
    description: 'Starter full-stack con Nuxt 4',
  },
)
</script>

<template>
  <div class="flex h-full w-full flex-col justify-between bg-slate-950 p-16 text-white">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-4">
        <div
          class="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-400 text-3xl font-black text-slate-950"
        >
          N
        </div>
        <div class="flex flex-col">
          <span class="text-2xl font-bold">Nuxt Notes</span>
          <span class="text-lg text-slate-400">Starter Nuxt 4 · Nitro v3</span>
        </div>
      </div>
      <div class="rounded-full border border-slate-700 px-5 py-2 text-lg text-slate-300">
        nuxt-notes
      </div>
    </div>

    <div class="flex flex-col gap-5">
      <div class="h-2 w-24 rounded-full bg-emerald-400" />
      <h1 class="text-[56px] font-black leading-tight tracking-tight">
        {{ title }}
      </h1>
      <p class="line-clamp-2 text-[26px] leading-snug text-slate-300">
        {{ description }}
      </p>
    </div>

    <div class="flex items-center gap-3 text-lg text-slate-400">
      <span>Nuxt UI 4</span>
      <span>·</span>
      <span>Pinia 4</span>
      <span>·</span>
      <span>Content 3</span>
      <span>·</span>
      <span>SEO</span>
      <span>·</span>
      <span>PWA</span>
      <span>·</span>
      <span>i18n</span>
      <span>·</span>
      <span>WebMCP</span>
    </div>
  </div>
</template>
