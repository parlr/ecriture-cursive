<script setup>
defineProps({
  labelKey: { type: String, required: true },
  min: { type: Number, required: true },
  max: { type: Number, required: true },
})
const model = defineModel({ type: Number, required: true })
</script>

<template>
  <div class="flex items-center gap-3">
    <input
      type="range"
      :min="min"
      :max="max"
      step="1"
      :value="model"
      :aria-label="$i18n(labelKey)"
      class="min-h-11 flex-1 cursor-pointer accent-primary focus-visible:outline-3 focus-visible:outline-accent"
      @input="model = Number($event.target.value)"
    />
    <output class="min-w-[3.5ch] text-end text-xl font-extrabold text-primary">{{ model }} %</output>
  </div>
</template>
