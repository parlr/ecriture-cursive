<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{ score: number; tone?: 'success' | 'retry' }>(), { tone: 'success' })
const percent = computed(() => Math.round(props.score * 100))
</script>

<template>
  <span
    class="grid size-14 shrink-0 place-items-center rounded-full text-sm font-extrabold"
    :style="{ background: `conic-gradient(currentColor 0 ${percent}%, color-mix(in srgb, currentColor 25%, transparent) 0)` }"
  >
    <span class="grid size-11 place-items-center rounded-full" :class="tone === 'retry' ? 'bg-accent' : 'bg-ok'">{{ percent }} %</span>
  </span>
</template>
