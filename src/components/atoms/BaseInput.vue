<script setup>
defineProps({
  labelKey: { type: String, required: true },
  type: { type: String, default: 'text' },
})
const model = defineModel({ type: String, default: '' })
</script>

<template>
  <input
    v-model="model"
    :type="type"
    :aria-label="$i18n(labelKey)"
    :placeholder="$i18n(labelKey)"
    class="min-h-11 w-full rounded-xl border-2 border-line bg-white px-3 text-base text-ink focus-visible:outline-3 focus-visible:outline-accent"
  />
</template>
