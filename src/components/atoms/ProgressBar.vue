<script setup>
import { computed } from 'vue'

const props = defineProps({
  value: { type: Number, required: true },
  labelKey: { type: String, required: true },
})
const percent = computed(() => Math.round(Math.min(Math.max(props.value, 0), 1) * 100))
</script>

<template>
  <div
    role="progressbar"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-valuenow="percent"
    :aria-label="$i18n(labelKey)"
    class="h-1.5 w-full overflow-hidden rounded-full bg-soft"
  >
    <span class="block h-full rounded-full bg-accent transition-[width]" :style="{ width: `${percent}%` }" />
  </div>
</template>
