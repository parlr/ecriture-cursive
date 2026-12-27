<script setup>
import { useModelFonts } from '@/composables/useModelFonts.js'
import LoadingSpinner from './LoadingSpinner.vue'

const props = defineProps({
  fonts: { type: Object, required: true },
  isLoading: { type: Boolean, default: false },
  hasFailed: { type: Boolean, default: false },
})
const loadedFonts = useModelFonts(() => props.fonts)
</script>

<template>
  <div class="grid min-h-24 rounded-xl bg-white text-ink">
    <LoadingSpinner v-if="isLoading" label-key="font-preview-loading" />
    <template v-else-if="loadedFonts">
      <p v-if="hasFailed" role="alert" class="rounded-xl bg-accent p-2 text-sm text-white">
        {{ $i18n('font-preview-error') }}
      </p>
      <p class="text-3xl leading-[3.2] break-words" :style="{ fontFamily: loadedFonts.display }">
        {{ $i18n('font-preview-sample') }}
      </p>
    </template>
  </div>
</template>
