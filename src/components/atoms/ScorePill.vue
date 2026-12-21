<script setup>
defineProps({
  firstTry: { type: Number, required: true },
  total: { type: Number, required: true },
})
</script>

<template>
  <span
    :aria-label="$i18n('score-pill-label', firstTry, total)"
    class="inline-flex items-center gap-1 rounded-full bg-white px-3 py-0.5 text-sm font-extrabold whitespace-nowrap text-primary"
  >
    <span aria-hidden="true">★</span><span aria-hidden="true">{{ firstTry }} / {{ total }}</span>
  </span>
</template>
