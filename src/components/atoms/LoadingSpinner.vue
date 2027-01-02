<script setup lang="ts">
import { ICONS } from './icons.ts'

defineProps<{ labelKey: string }>()
</script>

<template>
  <span role="status" :aria-label="$i18n(labelKey)" class="inline-grid place-items-center text-primary">
    <component :is="ICONS.loading" :size="40" aria-hidden="true" class="animate-spin motion-reduce:animate-none" />
  </span>
</template>
