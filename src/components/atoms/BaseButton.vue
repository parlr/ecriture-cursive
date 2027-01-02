<script setup lang="ts">
import { BUTTON_VARIANTS, type ButtonVariant } from './buttonVariants.ts'

withDefaults(
  defineProps<{
    labelKey: string
    variant?: ButtonVariant
    type?: 'button' | 'submit'
    disabled?: boolean
  }>(),
  { variant: 'primary', type: 'button' },
)
defineEmits<{ click: [] }>()
</script>

<template>
  <button
    :type="type"
    :disabled="disabled"
    class="min-h-11 min-w-11 cursor-pointer rounded-xl px-4 font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-1 active:shadow-none disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:active:translate-y-0"
    :class="BUTTON_VARIANTS[variant]"
    @click="$emit('click')"
  >
    {{ $i18n(labelKey) }}
  </button>
</template>
