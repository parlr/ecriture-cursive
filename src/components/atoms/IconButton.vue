<script setup>
import { ICONS } from './icons.js'

defineProps({
  labelKey: { type: String, required: true },
  icon: { type: String, required: true, validator: (v) => v in ICONS },
  // Writes the label under the icon, for children who do not read icons yet.
  showLabel: { type: Boolean, default: false },
})
defineEmits(['click'])
</script>

<template>
  <button
    type="button"
    :aria-label="showLabel ? undefined : $i18n(labelKey)"
    :title="$i18n(labelKey)"
    class="grid min-h-11 min-w-11 cursor-pointer place-content-center justify-items-center gap-0.5 rounded-xl bg-white/15 text-current focus-visible:outline-3 focus-visible:outline-accent"
    @click="$emit('click')"
  >
    <component :is="ICONS[icon]" :size="showLabel ? 26 : 24" :stroke-width="2.5" aria-hidden="true" />
    <span v-if="showLabel" class="text-sm leading-tight font-extrabold">{{ $i18n(labelKey) }}</span>
  </button>
</template>
