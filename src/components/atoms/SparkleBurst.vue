<script setup lang="ts">
import { Sparkle } from '@lucide/vue'

// Each sparkle flies from the centre to its own spot (x, y in px), far enough to pass a finger.
// Most go up: the hand covers what is below.
const SPARKLES = [
  { x: 0, y: -96, size: 26, delay: 0 },
  { x: 62, y: -72, size: 20, delay: 0 },
  { x: -46, y: -78, size: 20, delay: 0.03 },
  { x: 92, y: -22, size: 24, delay: 0.05 },
  { x: 30, y: -112, size: 16, delay: 0.1 },
  { x: -50, y: -30, size: 18, delay: 0.12 },
  { x: 82, y: -58, size: 26, delay: 0.16 },
  { x: -24, y: -104, size: 22, delay: 0.2 },
  { x: 76, y: 24, size: 18, delay: 0.22 },
  { x: 46, y: -94, size: 22, delay: 0.27 },
  { x: -44, y: 26, size: 16, delay: 0.3 },
  { x: 100, y: -44, size: 16, delay: 0.33 },
]
const sparkleStyle = ({ x, y, delay }: (typeof SPARKLES)[number]) => ({
  '--x': `${x}px`,
  '--y': `${y}px`,
  animationDelay: `${delay}s`,
})
</script>

<template>
  <span aria-hidden="true" class="pointer-events-none absolute inset-0 grid place-items-center motion-reduce:hidden">
    <Sparkle
      v-for="(sparkle, i) in SPARKLES"
      :key="i"
      data-test="sparkle"
      :size="sparkle.size"
      :stroke-width="1.5"
      class="col-start-1 row-start-1 animate-sparkle fill-current stroke-[#b88400] text-gold opacity-0"
      :style="sparkleStyle(sparkle)"
    />
  </span>
</template>
