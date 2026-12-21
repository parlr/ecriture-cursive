<script setup>
import { computed } from 'vue'

const props = defineProps({ score: { type: Number, required: true } })
const percent = computed(() => Math.round(props.score * 100))
</script>

<template>
  <span
    class="grid size-14 shrink-0 place-items-center rounded-full text-sm font-extrabold"
    :style="{ background: `conic-gradient(currentColor 0 ${percent}%, color-mix(in srgb, currentColor 25%, transparent) 0)` }"
  >
    <span class="grid size-11 place-items-center rounded-full bg-ok">{{ percent }} %</span>
  </span>
</template>
