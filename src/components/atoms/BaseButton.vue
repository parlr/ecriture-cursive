<script setup>
defineProps({
  labelKey: { type: String, required: true },
  variant: { type: String, default: 'primary', validator: (v) => ['primary', 'secondary', 'success', 'danger'].includes(v) },
  type: { type: String, default: 'button' },
  disabled: { type: Boolean, default: false },
})
defineEmits(['click'])

const VARIANTS = {
  primary: 'bg-primary text-white',
  secondary: 'bg-soft text-primary',
  success: 'bg-ok text-white',
  danger: 'bg-danger text-white',
}
</script>

<template>
  <button
    :type="type"
    :disabled="disabled"
    class="min-h-11 min-w-11 cursor-pointer rounded-xl px-4 font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
    :class="VARIANTS[variant]"
    @click="$emit('click')"
  >
    {{ $i18n(labelKey) }}
  </button>
</template>
