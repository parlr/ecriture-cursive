<script>
// Module scope: defineProps is hoisted out of setup, so its validator can only see module-level names.
const TONES = {
  glass: 'bg-white/15 text-current shadow-raised-glass',
  soft: 'bg-soft text-primary shadow-raised-soft',
  white: 'bg-white text-primary shadow-raised-soft',
  gold: 'bg-gold text-ink shadow-raised-gold',
  sun: 'bg-sun text-ink shadow-raised-sun',
  sky: 'bg-sky text-ink shadow-raised-sky',
}
</script>

<script setup>
// Raised like every button of the app: a solid edge below, pushed in when pressed.
import { ICONS } from './icons.js'

defineProps({
  labelKey: { type: String, required: true },
  icon: { type: String, required: true, validator: (v) => v in ICONS },
  // Writes the label under the icon, for children who do not read icons yet.
  showLabel: { type: Boolean, default: false },
  // Colour of the raised button: glass on the top bar, soft in dialogs, white on a list row, sun or sky on the practice screen.
  tone: { type: String, default: 'glass', validator: (v) => v in TONES },
  disabled: { type: Boolean, default: false },
})
defineEmits(['click'])
</script>

<template>
  <button
    type="button"
    :disabled="disabled"
    :aria-label="showLabel ? undefined : $i18n(labelKey)"
    :title="$i18n(labelKey)"
    class="grid min-h-11 min-w-11 cursor-pointer place-content-center justify-items-center gap-0.5 rounded-xl select-none focus-visible:outline-3 focus-visible:outline-accent active:translate-y-1 active:shadow-none disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:active:translate-y-0"
    :class="TONES[tone]"
    @click="$emit('click')"
  >
    <component :is="ICONS[icon]" :size="showLabel ? 26 : 24" :stroke-width="2.5" aria-hidden="true" />
    <span v-if="showLabel" class="text-sm leading-tight font-extrabold">{{ $i18n(labelKey) }}</span>
  </button>
</template>
