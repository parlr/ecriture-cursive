<script setup>
const props = defineProps({
  letter: { type: String, required: true },
})
defineEmits(['pick'])

// The translation places the letter: split it there, so the letter can be a button.
const SLOT = '\u0000'
const before = (text) => text.split(SLOT)[0]
const after = (text) => text.split(SLOT)[1] ?? ''
</script>

<template>
  <h2 class="px-4 pt-3 pb-2 text-center text-2xl font-extrabold">
    {{ before($i18n('practice-session-prompt', SLOT)) }}<button
      type="button"
      aria-haspopup="dialog"
      :aria-label="$i18n('practice-prompt-change', props.letter)"
      class="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1 rounded-xl px-2 text-primary underline decoration-dashed underline-offset-4 hover:bg-soft focus-visible:outline-3 focus-visible:outline-accent"
      @click="$emit('pick')"
    >
      {{ props.letter }}<span aria-hidden="true" class="text-sm no-underline">▾</span></button
    >{{ after($i18n('practice-session-prompt', SLOT)) }}
  </h2>
</template>
