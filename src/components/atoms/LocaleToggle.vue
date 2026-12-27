<script setup lang="ts">
import { computed } from 'vue'
import type { Locale, LocaleCode } from '@/domain/locales.ts'
import ToggleGroup from './ToggleGroup.vue'

const props = defineProps<{ locales: Locale[] }>()
const model = defineModel<LocaleCode>({ required: true })

// One big flag button per language, so a child can switch without a menu.
const options = computed(() =>
  props.locales.map(({ code, flag, name }) => ({ value: code, label: name, emoji: flag, lang: code })),
)
</script>

<template>
  <ToggleGroup label-key="locale-select-label" :options="options" :pressed="[model]" @toggle="model = $event" />
</template>
