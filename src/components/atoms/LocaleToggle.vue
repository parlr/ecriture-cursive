<script setup>
defineProps({
  locales: { type: Array, required: true },
})
const model = defineModel({ type: String, required: true })
</script>

<template>
  <div role="group" :aria-label="$i18n('locale-select-label')" class="flex flex-wrap gap-2">
    <!-- One big flag button per language, so a child can switch without a menu. -->
    <button
      v-for="locale in locales"
      :key="locale.code"
      type="button"
      :lang="locale.code"
      :aria-pressed="String(model === locale.code)"
      class="flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border-2 px-3 font-bold transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent"
      :class="model === locale.code ? 'border-primary bg-primary text-white shadow-raised-primary' : 'border-line bg-white text-ink'"
      @click="model = locale.code"
    >
      <span class="text-xl leading-none" aria-hidden="true">{{ locale.flag }}</span>
      {{ locale.name }}
    </button>
  </div>
</template>
