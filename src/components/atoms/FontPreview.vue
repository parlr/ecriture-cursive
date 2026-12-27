<script setup>
import { useModelFonts } from '@/composables/useModelFonts.js'
import LoadingSpinner from './LoadingSpinner.vue'

const props = defineProps({
  fonts: { type: Object, required: true },
})
const { fonts: loaded, isSlow } = useModelFonts(() => props.fonts)
</script>

<template>
  <div class="grid min-h-24 rounded-xl bg-white text-ink">
    <LoadingSpinner v-if="isSlow" label-key="font-preview-loading" />
    <template v-if="loaded">
      <p v-if="loaded.failed" role="alert" class="rounded-xl bg-accent p-2 text-sm text-white">
        {{ $i18n('font-preview-error') }}
      </p>
      <p class="text-3xl leading-[3.2] break-words" :style="{ fontFamily: loaded.display }">
        {{ $i18n('font-preview-sample') }}
      </p>
    </template>
  </div>
</template>
