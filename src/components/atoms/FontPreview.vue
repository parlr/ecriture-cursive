<script setup>
import { ref, watch } from 'vue'
import { loadFontFace } from '@/services/fontFaces.js'

const props = defineProps({
  url: { type: String, required: true },
})
const family = ref('cursive')

watch(
  () => props.url,
  async (url, _, onCleanup) => {
    let stale = false
    onCleanup(() => (stale = true))
    let loaded = 'cursive'
    try {
      loaded = await loadFontFace(url)
    } catch {
      // Keep the fallback family.
    }
    if (!stale) family.value = loaded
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
