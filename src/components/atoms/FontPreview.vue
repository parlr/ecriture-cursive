<script setup>
import { ref, watch } from 'vue'
import { loadFontFace } from '@/services/fontFaces.js'

const props = defineProps({
  url: { type: String, required: true },
})
const family = ref('cursive')

watch(
  () => props.url,
  async (url) => {
    try {
      family.value = await loadFontFace(url)
    } catch {
      family.value = 'cursive'
    }
  },
  { immediate: true },
)
</script>

<template>
  <p
    :data-url="url"
    class="rounded-xl bg-white overflow-hidden px-3 py-3 text-3xl leading-[1.6] break-words text-ink"
    :style="{ fontFamily: `'${family}', cursive` }"
  >
    {{ $i18n('font-preview-sample') }}
  </p>
</template>
