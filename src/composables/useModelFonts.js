import { ref, shallowRef, watch } from 'vue'
import { loadModelFonts } from '@/services/fontFaces.js'

/** Loading shorter than this shows nothing, so a fast one does not flicker. */
export const SLOW_MS = 300

/**
 * Follows the fonts of `modelFontUrls` that `getUrls` returns.
 * `fonts` is null until they are loaded, so nothing is drawn in another font meanwhile.
 */
export function useModelFonts(getUrls) {
  const fonts = shallowRef(null)
  const isSlow = ref(false)

  watch(
    [() => getUrls().display, () => getUrls().mask, () => getUrls().missing],
    async (_new, _old, onCleanup) => {
      let isStale = false
      const slowTimer = setTimeout(() => (isSlow.value = true), SLOW_MS)
      const stopWaiting = () => {
        clearTimeout(slowTimer)
        isSlow.value = false
      }
      onCleanup(() => {
        isStale = true
        stopWaiting()
      })
      fonts.value = null
      const loaded = await loadModelFonts(getUrls())
      if (isStale) return
      stopWaiting()
      fonts.value = loaded
    },
    { immediate: true },
  )

  return { fonts, isSlow }
}
