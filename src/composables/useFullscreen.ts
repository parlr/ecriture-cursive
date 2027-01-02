import { onScopeDispose, ref } from 'vue'

type LeaveOrEnter = () => Promise<void>

/** A document that may also have the webkit names, which TypeScript does not know. */
interface FullscreenDocument extends Document {
  webkitFullscreenEnabled?: boolean
  webkitFullscreenElement?: Element | null
  webkitExitFullscreen?: LeaveOrEnter
  documentElement: HTMLElement & { webkitRequestFullscreen?: LeaveOrEnter }
}

// The standard names, then the webkit ones that Safari on iPad still uses.
const APIS = [
  { enabled: 'fullscreenEnabled', element: 'fullscreenElement', request: 'requestFullscreen', exit: 'exitFullscreen', change: 'fullscreenchange' },
  {
    enabled: 'webkitFullscreenEnabled',
    element: 'webkitFullscreenElement',
    request: 'webkitRequestFullscreen',
    exit: 'webkitExitFullscreen',
    change: 'webkitfullscreenchange',
  },
] as const

const findApi = (doc: FullscreenDocument) => APIS.find((api) => doc[api.enabled] && typeof doc.documentElement[api.request] === 'function')

/**
 * Puts the whole app in fullscreen, top bar included.
 * `isFullscreen` follows the browser, also when it leaves fullscreen by itself (Esc, back gesture).
 */
export function useFullscreen(doc: FullscreenDocument = document) {
  const api = findApi(doc)
  const isFullscreen = ref(Boolean(api && doc[api.element]))
  if (!api) return { isSupported: false, isFullscreen, toggle: async () => {} }

  const sync = () => {
    isFullscreen.value = Boolean(doc[api.element])
  }
  doc.addEventListener(api.change, sync)
  onScopeDispose(() => doc.removeEventListener(api.change, sync))

  const toggle = async () => {
    try {
      if (doc[api.element]) await doc[api.exit]?.()
      else await doc.documentElement[api.request]?.()
    } catch {
      // The browser may refuse, for instance without a user gesture: the state stays as it is.
    }
    sync()
  }

  return { isSupported: true, isFullscreen, toggle }
}
