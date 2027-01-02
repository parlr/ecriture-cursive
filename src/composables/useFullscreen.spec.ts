import { afterEach, describe, expect, it, vi } from 'vitest'
import { effectScope } from 'vue'
import { useFullscreen } from './useFullscreen.ts'

// jsdom has no Fullscreen API: each test describes the browser it runs in.
function fakeBrowser({ prefix = '', supported = true } = {}) {
  const root = document.documentElement
  const name = (standard: string, webkit: string) => (prefix ? webkit : standard)
  let element: Element | null = null
  const change = () => document.dispatchEvent(new Event(`${prefix}fullscreenchange`))
  const enter = vi.fn(async () => {
    element = root
    change()
  })
  const exit = vi.fn(async () => {
    element = null
    change()
  })
  const props = {
    [name('fullscreenEnabled', 'webkitFullscreenEnabled')]: () => supported,
    [name('fullscreenElement', 'webkitFullscreenElement')]: () => element,
  }
  for (const [key, get] of Object.entries(props)) Object.defineProperty(document, key, { get, configurable: true })
  Object.defineProperty(document, name('exitFullscreen', 'webkitExitFullscreen'), { value: exit, configurable: true })
  Object.defineProperty(root, name('requestFullscreen', 'webkitRequestFullscreen'), { value: enter, configurable: true })
  return {
    enter,
    exit,
    // The browser leaves fullscreen by itself, as with Esc or the back gesture.
    leave() {
      element = null
      change()
    },
  }
}

const KEYS = ['fullscreenEnabled', 'fullscreenElement', 'exitFullscreen', 'webkitFullscreenEnabled', 'webkitFullscreenElement', 'webkitExitFullscreen']
afterEach(() => {
  for (const key of KEYS) Reflect.deleteProperty(document, key)
  for (const key of ['requestFullscreen', 'webkitRequestFullscreen']) Reflect.deleteProperty(document.documentElement, key)
})

function inScope() {
  const scope = effectScope()
  const fullscreen = scope.run(() => useFullscreen())!
  return { ...fullscreen, stop: () => scope.stop() }
}

describe('useFullscreen', () => {
  it('is not supported when the browser has no Fullscreen API', () => {
    expect(inScope().isSupported).toBe(false)
  })

  it('is not supported when the browser disables fullscreen', () => {
    fakeBrowser({ supported: false })
    expect(inScope().isSupported).toBe(false)
  })

  it('puts the whole app in fullscreen, then takes it out', async () => {
    const browser = fakeBrowser()
    const { isSupported, isFullscreen, toggle } = inScope()
    expect(isSupported).toBe(true)
    expect(isFullscreen.value).toBe(false)
    await toggle()
    expect(browser.enter).toHaveBeenCalledOnce()
    expect(isFullscreen.value).toBe(true)
    await toggle()
    expect(browser.exit).toHaveBeenCalledOnce()
    expect(isFullscreen.value).toBe(false)
  })

  it('follows the browser when it leaves fullscreen by itself', async () => {
    const browser = fakeBrowser()
    const { isFullscreen, toggle } = inScope()
    await toggle()
    browser.leave()
    expect(isFullscreen.value).toBe(false)
  })

  it('uses the webkit names on iPad', async () => {
    const browser = fakeBrowser({ prefix: 'webkit' })
    const { isSupported, isFullscreen, toggle } = inScope()
    expect(isSupported).toBe(true)
    await toggle()
    expect(browser.enter).toHaveBeenCalledOnce()
    expect(isFullscreen.value).toBe(true)
  })

  it('stops listening once its component is gone', async () => {
    const browser = fakeBrowser()
    const { isFullscreen, toggle, stop } = inScope()
    await toggle()
    stop()
    browser.leave()
    expect(isFullscreen.value).toBe(true)
  })

  it('stays quiet when the browser refuses fullscreen', async () => {
    const browser = fakeBrowser()
    browser.enter.mockRejectedValueOnce(new TypeError('not allowed'))
    const { isFullscreen, toggle } = inScope()
    await expect(toggle()).resolves.toBeUndefined()
    expect(isFullscreen.value).toBe(false)
  })
})
