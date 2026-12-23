<script setup>
import { onBeforeUnmount, ref } from 'vue'
import { ICONS } from './icons.js'

const props = defineProps({
  labelKey: { type: String, required: true },
  icon: { type: String, required: true, validator: (v) => v in ICONS },
  // How long the button must be held, in milliseconds.
  duration: { type: Number, default: 1000 },
})
const emit = defineEmits(['hold'])

// Water rises while the button is held; it drains fast if the finger leaves early.
const DRAIN_MS = 200
const filling = ref(false)
let timer = null

function press(event) {
  if (filling.value || event?.repeat) return
  filling.value = true
  timer = setTimeout(() => {
    release()
    emit('hold')
  }, props.duration)
}

function release() {
  clearTimeout(timer)
  timer = null
  filling.value = false
}

onBeforeUnmount(release)
</script>

<template>
  <button
    type="button"
    :aria-label="$i18n(labelKey)"
    :title="$i18n(labelKey)"
    class="relative grid size-14 cursor-pointer touch-none place-content-center overflow-hidden rounded-full bg-sun text-ink shadow-raised-sun select-none active:translate-y-1 active:shadow-none focus-visible:outline-3 focus-visible:outline-accent [-webkit-touch-callout:none]"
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
    <span
      data-test="water"
      aria-hidden="true"
      class="absolute inset-x-0 bottom-0 bg-sky"
      :style="{
        height: filling ? '100%' : '0%',
        transition: `height ${filling ? duration : DRAIN_MS}ms ${filling ? 'linear' : 'ease-out'}`,
      }"
    />
    <component :is="ICONS[icon]" :size="26" :stroke-width="2.5" aria-hidden="true" class="relative" />
  </button>
</template>
