import { onScopeDispose, ref } from 'vue'
import { tryFont } from '@/services/fontFaces.ts'

/** Tries a custom font before the settings keep it: `isLoading` and `hasFailed` tell how it goes. */
export function useFontTrial() {
  const isLoading = ref(false)
  const hasFailed = ref(false)
  let latest = 0

  /** Forgets the trial in progress, such as when another font or another child is chosen. */
  function cancel() {
    latest++
    isLoading.value = false
    hasFailed.value = false
  }

  /** Calls `save` only if the font works and nothing replaced it meanwhile. */
  async function tryThen(url: string, save: () => void) {
    cancel()
    const request = latest
    isLoading.value = true
    const works = await tryFont(url).then(
      () => true,
      () => false,
    )
    if (request !== latest) return
    isLoading.value = false
    hasFailed.value = !works
    if (works) save()
  }

  onScopeDispose(cancel)
  return { isLoading, hasFailed, tryThen, cancel }
}
