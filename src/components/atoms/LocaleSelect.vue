<script setup>
defineProps({
  locales: { type: Array, required: true },
})
const model = defineModel({ type: String, required: true })
</script>

<template>
  <select
    v-model="model"
    :aria-label="$i18n('locale-select-label')"
    class="min-h-11 cursor-pointer rounded-xl border-2 border-line bg-white px-2 text-base text-ink focus-visible:outline-3 focus-visible:outline-accent"
  >
    <option v-for="locale in locales" :key="locale.code" :value="locale.code" :lang="locale.code">
      {{ locale.flag }} {{ locale.name }}
    </option>
  </select>
</template>
