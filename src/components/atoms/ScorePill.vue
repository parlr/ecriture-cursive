<script setup>
defineProps({
  firstTry: { type: Number, required: true },
  total: { type: Number, required: true },
  // Narrow places, such as the top bar next to the name.
  compact: { type: Boolean, default: false },
})
</script>

<template>
  <span
    :aria-label="$i18n('score-pill-label', firstTry, total)"
    class="inline-flex shrink-0 items-center gap-1 rounded-full bg-white py-0.5 font-extrabold whitespace-nowrap text-primary"
    :class="compact ? 'px-2 text-xs' : 'px-3 text-sm'"
  >
    <span aria-hidden="true">★</span><span aria-hidden="true">{{ compact ? `${firstTry}/${total}` : `${firstTry} / ${total}` }}</span>
  </span>
</template>
