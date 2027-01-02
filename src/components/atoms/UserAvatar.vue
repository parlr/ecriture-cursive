<script setup lang="ts">
import { computed } from 'vue'

type Tone = 'solid' | 'light' | 'glass' | 'accent' | 'muted'
type Size = 'sm' | 'md'

const TONES: Record<Tone, string> = {
  solid: 'bg-primary text-white',
  light: 'bg-white text-primary',
  glass: 'bg-white/20 text-white',
  accent: 'bg-accent text-white',
  muted: 'bg-line text-primary',
}
const SIZES: Record<Size, string> = { sm: 'size-6 text-xs', md: 'size-8' }

const props = withDefaults(defineProps<{ name: string; tone?: Tone; size?: Size }>(), {
  tone: 'solid',
  size: 'md',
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
