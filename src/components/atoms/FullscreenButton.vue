<script setup lang="ts">
import { computed } from 'vue'
import { useFullscreen } from '@/composables/useFullscreen.ts'
import { ICONS } from './icons.ts'

const { isSupported, isFullscreen, toggle } = useFullscreen()
const labelKey = computed(() => (isFullscreen.value ? 'fullscreen-button-exit' : 'fullscreen-button-enter'))
</script>

<template>
  <!-- Hidden where the browser has no Fullscreen API, such as Safari on iPhone. -->
  <button
    v-if="isSupported"
    type="button"
    :aria-label="$i18n(labelKey)"
    :title="$i18n(labelKey)"
    :aria-pressed="isFullscreen"
    class="grid size-14 cursor-pointer place-content-center rounded-full bg-sky text-ink shadow-raised-sky select-none active:translate-y-1 active:shadow-none focus-visible:outline-3 focus-visible:outline-accent"
    @click="toggle"
  >
    <component :is="ICONS[isFullscreen ? 'minimize' : 'expand']" :size="26" :stroke-width="2.5" aria-hidden="true" />
  </button>
</template>
