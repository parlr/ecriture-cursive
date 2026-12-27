import { shallowRef, watch } from 'vue'
import type { FontUrls } from '@/domain/fonts.ts'
import { type FontStacks, loadModelFonts } from '@/services/fontFaces.ts'

/**
 * Follows the fonts of `modelFontUrls` that `getUrls` returns, as CSS font stacks.
 * It is null until the first ones are ready, so nothing is drawn in another font before.
 */
export function useModelFonts(getUrls: () => FontUrls) {
  const fonts = shallowRef<FontStacks | null>(null)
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
