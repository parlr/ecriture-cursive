<script setup>
import { useModelFonts } from '@/composables/useModelFonts.js'

const props = defineProps({
  fonts: { type: Object, required: true },
})
const loadedFonts = useModelFonts(() => props.fonts)
</script>

<template>
  <div class="grid min-h-24 rounded-xl bg-white text-ink">
    <p v-if="loadedFonts" class="text-3xl leading-[3.2] break-words" :style="{ fontFamily: loadedFonts.display }">
      {{ $i18n('font-preview-sample') }}
    </p>
  </div>
</template>
