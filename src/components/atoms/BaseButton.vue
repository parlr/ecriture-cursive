<script setup lang="ts">
type Variant = 'primary' | 'secondary' | 'success' | 'danger'

// Raised: a solid edge below, pushed in when pressed.
withDefaults(
  defineProps<{
    labelKey: string
    variant?: Variant
    type?: 'button' | 'submit'
    disabled?: boolean
  }>(),
  { variant: 'primary', type: 'button' },
)
defineEmits<{ click: [] }>()

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-primary text-white shadow-raised-primary',
  secondary: 'border-2 border-line bg-white text-primary shadow-raised-soft',
  success: 'bg-ok text-white shadow-raised-ok',
  danger: 'bg-danger text-white shadow-raised-danger',
}
</script>

<template>
  <button
    :type="type"
    :disabled="disabled"
    class="min-h-11 min-w-11 cursor-pointer rounded-xl px-4 font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-1 active:shadow-none disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:active:translate-y-0"
    :class="VARIANTS[variant]"
    @click="$emit('click')"
  >
    {{ $i18n(labelKey) }}
  </button>
</template>
