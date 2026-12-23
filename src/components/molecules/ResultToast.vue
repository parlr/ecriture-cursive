<script setup>
// Rises over the bottom of the board; a tap anywhere on it sends it away.
import ResultBadge from '@/components/atoms/ResultBadge.vue'

defineProps({
  messageKey: { type: String, required: true },
  score: { type: Number, required: true },
  tone: { type: String, default: 'success', validator: (v) => ['success', 'retry'].includes(v) },
})
defineEmits(['dismiss'])
</script>

<template>
  <div
    role="status"
    :title="$i18n('result-toast-dismiss')"
    class="flex animate-toast-in cursor-pointer items-center justify-between gap-3 rounded-2xl px-4 py-3 font-extrabold text-white select-none motion-reduce:animate-none"
    :class="tone === 'retry' ? 'bg-accent' : 'bg-ok'"
    @click="$emit('dismiss')"
  >
    <span>{{ $i18n(messageKey) }}</span>
    <ResultBadge :score="score" :tone="tone" />
  </div>
</template>
