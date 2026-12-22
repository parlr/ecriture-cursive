<script setup>
import BaseButton from '@/components/atoms/BaseButton.vue'
import IconButton from '@/components/atoms/IconButton.vue'

defineProps({
  canCheck: { type: Boolean, required: true },
  succeeded: { type: Boolean, required: true },
})
defineEmits(['clear', 'check', 'skip', 'next'])
</script>

<template>
  <div
    class="grid gap-2 p-3 transition-[grid-template-columns] duration-500 ease-out motion-reduce:transition-none"
    :class="succeeded ? 'grid-cols-[24%_1fr_0%]' : 'grid-cols-[24%_1fr_24%]'"
  >
    <!-- On success the skip column shrinks to 0 % and the next button grows into it. -->
    <IconButton
      data-test="clear"
      icon="broom"
      label-key="practice-session-clear"
      show-label
      class="size-full bg-sun! text-ink shadow-raised-sun active:translate-y-1 active:shadow-none"
      @click="$emit('clear')"
    />
    <BaseButton
      v-if="succeeded"
      data-test="next"
      variant="success"
      label-key="practice-session-next"
      class="min-h-16 animate-grow text-2xl shadow-raised-ok active:translate-y-1 active:shadow-none motion-reduce:animate-none"
      @click="$emit('next')"
    />
    <BaseButton
      v-else
      data-test="check"
      label-key="practice-session-check"
      class="min-h-16 text-2xl shadow-raised-primary active:translate-y-1 active:shadow-none disabled:shadow-none"
      :disabled="!canCheck"
      @click="$emit('check')"
    />
    <IconButton
      v-if="!succeeded"
      data-test="skip"
      icon="skip"
      label-key="practice-session-skip"
      show-label
      class="size-full bg-sky! text-ink shadow-raised-sky active:translate-y-1 active:shadow-none"
      @click="$emit('skip')"
    />
  </div>
</template>
