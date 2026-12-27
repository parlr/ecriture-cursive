<script setup lang="ts">
const props = defineProps<{ letter: string }>()
defineEmits<{ pick: [] }>()

// The translation places the letter: split it there, so the letter can be a button.
const SLOT = '\u0000'
const before = (text: string) => text.split(SLOT)[0]
const after = (text: string) => text.split(SLOT)[1] ?? ''
</script>

<template>
  <h2 class="px-4 pt-3 pb-2 text-center text-2xl font-extrabold">
    {{ before($i18n('practice-session-prompt', SLOT)) }}<button
      type="button"
      aria-haspopup="dialog"
      :aria-label="$i18n('practice-prompt-change', props.letter)"
      class="mx-1 inline-flex min-h-11 min-w-11 -translate-y-0.5 cursor-pointer items-center justify-center rounded-xl border-2 border-primary bg-white px-3 text-primary shadow-raised transition hover:bg-soft focus-visible:outline-3 focus-visible:outline-accent active:translate-y-0 active:shadow-none"
      @click="$emit('pick')"
    >
      {{ props.letter }}</button
    >{{ after($i18n('practice-session-prompt', SLOT)) }}
  </h2>
</template>
