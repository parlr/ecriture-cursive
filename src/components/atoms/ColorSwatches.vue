<script setup lang="ts" generic="Color extends string">
import { nextTick, ref } from 'vue'

const props = defineProps<{ colors: readonly Color[] }>()
const model = defineModel<Color>({ required: true })
const swatches = ref<HTMLButtonElement[]>([])
const STEPS: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }

// A radio group is one tab stop; the arrow keys move the choice, wrapping around.
async function move(event: KeyboardEvent, index: number) {
  const step = STEPS[event.key]
  if (!step) return
  event.preventDefault()
  const next = (index + step + props.colors.length) % props.colors.length
  model.value = props.colors[next]
  await nextTick()
  swatches.value[next]?.focus()
}
</script>

<template>
  <div role="radiogroup" :aria-label="$i18n('color-swatches-label')" class="flex flex-wrap gap-2">
    <button
      v-for="(color, index) in colors"
      :key="color"
      ref="swatches"
      type="button"
      role="radio"
      :aria-checked="color === model"
      :aria-label="color"
      :tabindex="color === model || (index === 0 && !colors.includes(model)) ? 0 : -1"
      class="grid size-11 cursor-pointer place-items-center rounded-full text-white ring-offset-2 focus-visible:outline-3 focus-visible:outline-accent"
      :class="color === model ? 'ring-3 ring-ink' : ''"
      :style="{ background: color }"
      @click="model = color"
      @keydown="move($event, index)"
    >
      <span v-if="color === model" aria-hidden="true" class="text-lg font-extrabold">✓</span>
    </button>
  </div>
</template>
