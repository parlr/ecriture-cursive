<script setup>
import { computed } from 'vue'
import { ICONS } from './icons.js'

const props = defineProps({
  labelKey: { type: String, required: true },
  pressed: { type: Boolean, required: true },
  icon: { type: String, default: null, validator: (v) => v === null || v in ICONS },
  // primary: the app's main options. secondary: lighter, for extras such as other scripts.
  tone: { type: String, default: 'primary', validator: (t) => ['primary', 'secondary'].includes(t) },
})
const emit = defineEmits(['toggle'])

const TONES = {
  primary: { on: 'border-primary bg-primary text-white', off: 'border-primary bg-white text-primary' },
  secondary: { on: 'border-primary bg-soft text-primary', off: 'border-line bg-white text-muted' },
}
const toneClass = computed(() => TONES[props.tone][props.pressed ? 'on' : 'off'])
</script>

<template>
  <button
    type="button"
    :aria-pressed="String(pressed)"
    class="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border-2 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent"
    :class="[toneClass, icon ? 'px-3' : 'px-4']"
    @click="emit('toggle', !props.pressed)"
  >
    <component :is="ICONS[icon]" v-if="icon" :size="20" :stroke-width="2.5" aria-hidden="true" />
    {{ $i18n(labelKey) }}
  </button>
</template>
