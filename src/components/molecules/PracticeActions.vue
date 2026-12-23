<script setup>
import BaseButton from '@/components/atoms/BaseButton.vue'
import IconButton from '@/components/atoms/IconButton.vue'

defineProps({
  canCheck: { type: Boolean, required: true },
  canUndo: { type: Boolean, required: true },
  succeeded: { type: Boolean, required: true },
})
defineEmits(['undo', 'check', 'skip', 'next'])
</script>

<template>
  <div
    class="grid gap-2 p-3 transition-[grid-template-columns] duration-500 ease-out motion-reduce:transition-none"
    :class="succeeded ? 'grid-cols-[0%_1fr_0%]' : 'grid-cols-[24%_1fr_24%]'"
  >
    <!-- On success the undo and skip columns shrink to 0 % and the next button grows into them. -->
    <IconButton
      v-if="!succeeded"
      data-test="undo"
      icon="undo"
      label-key="practice-session-undo"
      show-label
      tone="sun"
      class="size-full"
      :disabled="!canUndo"
      @click="$emit('undo')"
    />
    <BaseButton
      v-if="succeeded"
      data-test="next"
      variant="success"
      label-key="practice-session-next"
      class="col-start-2 min-h-16 animate-grow text-2xl motion-reduce:animate-none"
      @click="$emit('next')"
    />
    <BaseButton
      v-else
      data-test="check"
      label-key="practice-session-check"
      class="min-h-16 text-2xl"
      :disabled="!canCheck"
      @click="$emit('check')"
    />
    <IconButton
      v-if="!succeeded"
      data-test="skip"
      icon="skip"
      label-key="practice-session-skip"
      show-label
      tone="sky"
      class="size-full"
      @click="$emit('skip')"
    />
  </div>
</template>
