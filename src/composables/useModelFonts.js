import { shallowRef, watch } from 'vue'
import { loadModelFonts } from '@/services/fontFaces.js'

/**
 * Follows the fonts of `modelFontUrls` that `getUrls` returns, as CSS font stacks.
 * It is null until the first ones are ready, so nothing is drawn in another font before.
 */
export function useModelFonts(getUrls) {
  const fonts = shallowRef(null)
  watch(
    [() => getUrls().display, () => getUrls().mask, () => getUrls().missing],
    async (_new, _old, onCleanup) => {
      let isStale = false
      onCleanup(() => (isStale = true))
      const loaded = await loadModelFonts(getUrls())
      if (!isStale) fonts.value = loaded
    },
    { immediate: true },
  )
  return fonts
}
