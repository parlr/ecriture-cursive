<script setup>
defineProps({
  options: { type: Array, required: true },
})
const model = defineModel({ type: String, required: true })
</script>

<template>
  <div class="grid auto-cols-fr grid-flow-col gap-1 rounded-xl bg-white p-1">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      :aria-pressed="String(model === option.value)"
      class="min-h-11 cursor-pointer rounded-lg px-2 text-sm font-bold focus-visible:outline-3 focus-visible:outline-accent"
      :class="model === option.value ? 'bg-primary text-white' : 'text-ink'"
      @click="model = option.value"
    >
      {{ $i18n(option.labelKey) }}
    </button>
  </div>
</template>
