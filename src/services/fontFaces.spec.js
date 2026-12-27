import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// jsdom has no FontFace: each test answers for the network through `network[url]`.
let network
let added
let loadModelFonts
let FONT_TIMEOUT_MS

class FakeFontFace {
  constructor(family, source) {
    this.family = family
    this.url = source.slice('url("'.length, -'")'.length)
  }
  load() {
    return new Promise((resolve, reject) => {
      network[this.url] = { arrive: () => resolve(this), fail: () => reject(new Error('network')) }
    })
  }
}
const familyOf = (url) => added.find((face) => face.url === url).family

beforeEach(async () => {
  vi.useFakeTimers()
  network = {}
  added = []
  vi.stubGlobal('FontFace', FakeFontFace)
  Object.defineProperty(document, 'fonts', { configurable: true, value: { add: (face) => added.push(face) } })
  vi.resetModules() // Forgets the fonts of the previous test.
  ;({ loadModelFonts, FONT_TIMEOUT_MS } = await import('./fontFaces.js'))
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  delete document.fonts
})

const custom = { display: 'custom', mask: 'custom', backup: { display: 'lines', mask: 'plain' } }

describe('loadModelFonts', () => {
  it('answers only once every font has arrived', async () => {
    const done = vi.fn()
    const loading = loadModelFonts({ display: 'lines', mask: 'plain' }).then(done)
    network.lines.arrive()
    await vi.advanceTimersByTimeAsync(0)
    expect(done).not.toHaveBeenCalled()
    network.plain.arrive()
    await loading
    expect(done).toHaveBeenCalledWith({
      display: `"${familyOf('lines')}"`,
      mask: `"${familyOf('plain')}"`,
      failed: false,
    })
  })

  it('puts the font for missing glyphs after the custom one', async () => {
    const loading = loadModelFonts({ ...custom, missing: 'noto' })
    network.custom.arrive()
    network.noto.arrive()
    await vi.advanceTimersByTimeAsync(0)
    const both = `"${familyOf('custom')}", "${familyOf('noto')}"`
    expect(await loading).toEqual({ display: both, mask: both, failed: false })
  })

  it('uses the backup fonts when a custom font fails, and says so', async () => {
    const loading = loadModelFonts(custom)
    network.custom.fail()
    await vi.advanceTimersByTimeAsync(0)
    network.lines.arrive()
    network.plain.arrive()
    expect(await loading).toEqual({
      display: `"${familyOf('lines')}"`,
      mask: `"${familyOf('plain')}"`,
      failed: true,
    })
  })

  it('uses the browser font when the backup fails too', async () => {
    const loading = loadModelFonts(custom)
    network.custom.fail()
    await vi.advanceTimersByTimeAsync(0)
    network.lines.fail()
    expect(await loading).toEqual({ display: 'cursive', mask: 'cursive', failed: true })
  })

  it('gives up on a font that never answers, then uses it for the next character if it arrives late', async () => {
    const loading = loadModelFonts(custom)
    await vi.advanceTimersByTimeAsync(FONT_TIMEOUT_MS)
    network.lines.arrive()
    network.plain.arrive()
    expect((await loading).failed).toBe(true)
    // The next character does not wait again for the same silent address.
    expect((await loadModelFonts(custom)).failed).toBe(true)

    network.custom.arrive()
    await vi.advanceTimersByTimeAsync(0)
    const late = `"${familyOf('custom')}"`
    expect(await loadModelFonts(custom)).toEqual({ display: late, mask: late, failed: false })
  })

  it('asks again for a font that failed', async () => {
    const first = loadModelFonts({ display: 'lines', mask: 'lines' })
    network.lines.fail()
    expect((await first).failed).toBe(true)
    const second = loadModelFonts({ display: 'lines', mask: 'lines' })
    network.lines.arrive()
    expect((await second).failed).toBe(false)
  })

  it('never gives two fonts the same family, even after a failure', async () => {
    const failing = loadModelFonts({ display: 'bad', mask: 'good' })
    network.bad.fail()
    network.good.arrive()
    await failing
    const next = loadModelFonts({ display: 'other', mask: 'good' })
    network.other.arrive()
    const { display, mask } = await next
    expect(display).not.toBe(mask)
  })
})
