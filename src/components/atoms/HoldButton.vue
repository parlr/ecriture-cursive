<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { ICONS, type IconName } from './icons.ts'
import SparkleBurst from './SparkleBurst.vue'

const props = withDefaults(
  defineProps<{
    labelKey: string
    icon: IconName
    /** How long the button must be held, in milliseconds. */
    duration?: number
  }>(),
  { duration: 400 },
)
const emit = defineEmits<{ hold: [] }>()

// Sparkles fly while the button is held, past the finger that hides it. They stop if it leaves
// early; after a full hold, the last ones finish their flight.
const LAST_SPARKLES_MS = 500
const burst = ref(0)
const sparkling = ref(false)
type Timer = ReturnType<typeof setTimeout>
let holdTimer: Timer | undefined
let sparkleTimer: Timer | undefined

function press(event: PointerEvent | KeyboardEvent) {
  if (holdTimer || ('repeat' in event && event.repeat)) return
  clearTimeout(sparkleTimer)
  burst.value++
  sparkling.value = true
  holdTimer = setTimeout(complete, props.duration)
}

function complete() {
  holdTimer = undefined
  sparkleTimer = setTimeout(() => (sparkling.value = false), LAST_SPARKLES_MS)
  emit('hold')
}

function release() {
  if (!holdTimer) return
  clearTimeout(holdTimer)
  holdTimer = undefined
  sparkling.value = false
}

onBeforeUnmount(() => {
  clearTimeout(holdTimer)
  clearTimeout(sparkleTimer)
})
</script>

<template>
  <button
    type="button"
    :aria-label="$i18n(labelKey)"
    :title="$i18n(labelKey)"
    class="relative grid size-14 cursor-pointer touch-none place-content-center rounded-full bg-sun text-ink shadow-raised-sun select-none active:translate-y-1 active:shadow-none focus-visible:outline-3 focus-visible:outline-accent [-webkit-touch-callout:none]"
    @pointerdown.prevent="press"
    @pointerup="release"
    @pointerleave="release"
    @pointercancel="release"
    @keydown.enter.prevent="press"
    @keydown.space.prevent="press"
    @keyup.enter="release"
    @keyup.space="release"
    @blur="release"
    @contextmenu.prevent
  >
    <component :is="ICONS[icon]" :size="26" :stroke-width="2.5" aria-hidden="true" />
    <SparkleBurst v-if="sparkling" :key="burst" />
  </button>
</template>
