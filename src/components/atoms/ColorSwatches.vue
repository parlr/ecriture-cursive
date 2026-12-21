<script setup>
defineProps({
  colors: { type: Array, required: true },
})
const model = defineModel({ type: String, required: true })
</script>

<template>
  <div role="radiogroup" :aria-label="$i18n('color-swatches-label')" class="flex flex-wrap gap-2">
    <button
      v-for="color in colors"
      :key="color"
      type="button"
      role="radio"
      :aria-checked="String(color === model)"
      :aria-label="color"
      class="grid size-11 cursor-pointer place-items-center rounded-full text-white ring-offset-2 focus-visible:outline-3 focus-visible:outline-accent"
      :class="color === model ? 'ring-3 ring-ink' : ''"
      :style="{ background: color }"
      @click="model = color"
    >
      <span v-if="color === model" aria-hidden="true" class="text-lg font-extrabold">✓</span>
    </button>
  </div>
</template>
