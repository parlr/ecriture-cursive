<script setup>
const props = defineProps({
  labelKey: { type: String, required: true },
  pressed: { type: Boolean, required: true },
})
const emit = defineEmits(['toggle'])
</script>

<template>
  <button
    type="button"
    :aria-pressed="String(pressed)"
    class="min-h-11 cursor-pointer rounded-full border-2 border-primary px-4 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent"
    :class="pressed ? 'bg-primary text-white' : 'bg-white text-primary'"
    @click="emit('toggle', !props.pressed)"
  >
    {{ $i18n(labelKey) }}
  </button>
</template>
