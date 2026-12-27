<script setup lang="ts">
withDefaults(
  defineProps<{
    /** The star leaves with the success message; the confetti has already fallen by then. */
    star?: boolean
  }>(),
  { star: true },
)

// Each piece flies to its own spot (x, y in px) while it spins (r in deg).
const CONFETTI = [
  { x: -120, y: -260, r: 400, color: '#ff6b3d', delay: 0 },
  { x: 90, y: -300, r: -380, color: '#6236ff', delay: 0.05 },
  { x: -60, y: -340, r: 520, color: '#1f9d6a', delay: 0.1 },
  { x: 130, y: -220, r: 300, color: '#ffc531', delay: 0.02 },
  { x: -140, y: -180, r: -420, color: '#ffc531', delay: 0.08 },
  { x: 40, y: -360, r: 360, color: '#ff6b3d', delay: 0.12 },
  { x: -20, y: -280, r: -300, color: '#9ec5ff', delay: 0.04 },
  { x: 150, y: -320, r: 460, color: '#1f9d6a', delay: 0.15 },
  { x: -100, y: -370, r: -500, color: '#6236ff', delay: 0.18 },
  { x: 70, y: -200, r: 380, color: '#ef8c8c', delay: 0.06 },
  { x: -170, y: -300, r: 340, color: '#9ec5ff', delay: 0.1 },
  { x: 180, y: -250, r: -360, color: '#ff6b3d', delay: 0.14 },
]
const pieceStyle = ({ x, y, r, color, delay }: (typeof CONFETTI)[number]) => ({
  '--x': `${x}px`,
  '--y': `${y}px`,
  '--r': `${r}deg`,
  background: color,
  animationDelay: `${delay}s`,
})
</script>

<template>
  <div aria-hidden="true" class="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden">
    <i
      v-for="(piece, i) in CONFETTI"
      :key="i"
      data-test="confetti"
      class="absolute bottom-24 left-1/2 h-3.5 w-2.5 animate-confetti rounded-sm opacity-0"
      :style="pieceStyle(piece)"
    />
    <span v-if="star" data-test="star" class="absolute right-6 bottom-28 origin-bottom animate-hop text-5xl">⭐</span>
  </div>
</template>
