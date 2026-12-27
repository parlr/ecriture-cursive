import { onScopeDispose, ref } from 'vue'
import { embedFont } from '@/services/fontFaces.js'

/** Gets a custom font ready in the settings: `isLoading` and `hasFailed` tell how it goes. */
export function useFontDownload() {
  const isLoading = ref(false)
  const hasFailed = ref(false)
  let latest = 0

  /** Forgets the download in progress, such as when another font or another child is chosen. */
  function cancel() {
    latest++
    isLoading.value = false
    hasFailed.value = false
  }

  /** Calls `save` with the font as a data URL, only if it works and nothing replaced it meanwhile. */
  async function download(url, save) {
    cancel()
    const request = latest
    isLoading.value = true
    let data = null
    try {
      data = await embedFont(url)
    } catch {
      // Told by hasFailed.
    }
    if (request !== latest) return
    isLoading.value = false
    hasFailed.value = data === null
    if (data !== null) save(data)
  }

  onScopeDispose(cancel)
  return { isLoading, hasFailed, download, cancel }
}
