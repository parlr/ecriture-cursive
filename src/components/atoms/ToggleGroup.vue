<script setup lang="ts" generic="Value extends string">
import { computed } from 'vue'
import { ICONS } from './icons.ts'
import type { ToggleOption } from './toggleOption.ts'

type Tone = 'primary' | 'secondary'

const props = withDefaults(
  defineProps<{
    /** Accessible name of the group. */
    labelKey: string
    options: ToggleOption<Value>[]
    /** Values of the options in use: one for a choice, any number for a set. */
    pressed: Value[]
    /** primary: the app's main options. secondary: lighter, for extras such as other scripts. */
    tone?: Tone
  }>(),
  { tone: 'primary' },
)
const emit = defineEmits<{ toggle: [value: Value, isPressed: boolean] }>()

const RAISED = 'border-line bg-white text-primary shadow-raised-soft active:translate-y-1 active:shadow-none'
// The line between two pressed neighbours stays visible.
const SUNKEN: Record<Tone, string> = {
  primary: 'z-10 translate-y-1 border-primary bg-primary text-white shadow-sunken-primary [[aria-pressed=true]+&]:border-l-line',
  secondary: 'z-10 translate-y-1 border-tint-edge bg-tint text-ink shadow-sunken-tint',
}

// Neighbours overlap by their border, and only the group's outer corners are round.
const ONE_ROW = 'not-first:-ml-0.5 first:rounded-l-3xl last:rounded-r-3xl'
// Four options are too wide for a phone: two rows there, one row on a tablet.
const TWO_ROWS = [
  'rounded-tl-3xl sm:rounded-bl-3xl',
  '-ml-0.5 rounded-tr-3xl sm:rounded-tr-none',
  'rounded-bl-3xl sm:-ml-0.5 sm:rounded-bl-none',
  '-ml-0.5 rounded-br-3xl sm:rounded-tr-3xl',
]
const hasTwoRows = computed(() => props.options.length === TWO_ROWS.length)

const isPressed = (option: ToggleOption<Value>) => props.pressed.includes(option.value)
</script>

<template>
  <!-- The bottom padding leaves room for the raised edge, where a pressed button sinks. -->
  <div role="group" :aria-label="$i18n(labelKey)" class="grid gap-y-1 pb-1" :class="hasTwoRows ? 'grid-cols-2 sm:grid-cols-4' : 'grid-flow-col'">
    <button
      v-for="(option, index) in options"
      :key="option.value"
      type="button"
      :lang="option.lang"
      :aria-pressed="isPressed(option)"
      class="flex min-h-11 cursor-pointer items-center justify-center gap-1.5 border-2 px-1 text-sm font-bold whitespace-nowrap focus-visible:z-20 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent"
      :class="[isPressed(option) ? SUNKEN[tone] : RAISED, hasTwoRows ? TWO_ROWS[index] : ONE_ROW]"
      @click="emit('toggle', option.value, !isPressed(option))"
    >
      <component :is="ICONS[option.icon]" v-if="option.icon" :size="20" :stroke-width="2.5" aria-hidden="true" />
      <span v-if="option.emoji" class="text-xl leading-none" aria-hidden="true">{{ option.emoji }}</span>
      {{ option.label ?? $i18n(option.labelKey) }}
    </button>
  </div>
</template>
