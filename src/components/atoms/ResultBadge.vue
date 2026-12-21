<script setup>
import { computed } from 'vue'

const props = defineProps({
  score: { type: Number, required: true },
  tone: { type: String, default: 'success', validator: (v) => ['success', 'retry'].includes(v) },
})
const percent = computed(() => Math.round(props.score * 100))
</script>

<template>
  <span
    class="grid size-14 shrink-0 place-items-center rounded-full text-sm font-extrabold"
    :class="tone === 'retry' ? 'text-accent' : ''"
    :style="{ background: `conic-gradient(currentColor 0 ${percent}%, color-mix(in srgb, currentColor 25%, transparent) 0)` }"
  >
    <span class="grid size-11 place-items-center rounded-full" :class="tone === 'retry' ? 'bg-white text-ink' : 'bg-ok'">{{ percent }} %</span>
  </span>
</template>
