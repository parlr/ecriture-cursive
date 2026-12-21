<script setup>
import { ICONS } from './icons.js'

defineProps({
  labelKey: { type: String, required: true },
  icon: { type: String, required: true, validator: (v) => v in ICONS },
})
defineEmits(['click'])
</script>

<template>
  <button
    type="button"
    :aria-label="$i18n(labelKey)"
    :title="$i18n(labelKey)"
    class="grid min-h-11 min-w-11 cursor-pointer place-items-center rounded-xl bg-white/15 text-current focus-visible:outline-3 focus-visible:outline-accent"
    @click="$emit('click')"
  >
    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
      <path :d="ICONS[icon]" />
    </svg>
  </button>
</template>
