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
    :class="succeeded ? 'grid-cols-[15%_1fr_0%]' : 'grid-cols-[15%_1fr_15%]'"
  >
    <!-- On success the skip column shrinks to 0 % and the next button grows into it. -->
    <IconButton data-test="clear" icon="eraser" label-key="practice-session-clear" class="size-full bg-soft! text-primary" @click="$emit('clear')" />
    <BaseButton
      v-if="succeeded"
      data-test="next"
      variant="success"
      label-key="practice-session-next"
      class="min-h-14 animate-grow text-xl motion-reduce:animate-none"
      @click="$emit('next')"
    />
    <BaseButton
      v-else
      data-test="check"
      label-key="practice-session-check"
      class="min-h-14 text-xl"
      :disabled="!canCheck"
      @click="$emit('check')"
    />
    <IconButton v-if="!succeeded" data-test="skip" icon="skip" label-key="practice-session-skip" class="size-full bg-soft! text-primary" @click="$emit('skip')" />
  </div>
</template>
