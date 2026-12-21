<script setup>
import { computed } from 'vue'

const TONES = {
  solid: 'bg-primary text-white',
  light: 'bg-white text-primary',
  glass: 'bg-white/20 text-white',
  accent: 'bg-accent text-white',
  muted: 'bg-line text-primary',
}
const SIZES = { sm: 'size-6 text-xs', md: 'size-8' }

const props = defineProps({
  name: { type: String, required: true },
  tone: { type: String, default: 'solid' },
  size: { type: String, default: 'md' },
})
const initial = computed(() => [...props.name.trim()][0]?.toLocaleUpperCase('fr') ?? '?')
</script>

<template>
  <span
    aria-hidden="true"
    class="grid shrink-0 place-items-center rounded-full font-extrabold"
    :class="[TONES[tone], SIZES[size]]"
  >
    {{ initial }}
  </span>
</template>
