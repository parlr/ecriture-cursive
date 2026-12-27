import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// jsdom has no FontFace: each test answers for the network through `network[url]`.
let network: Record<string, { arrive: () => void; fail: () => void }>
let added: FakeFontFace[]
let service: typeof import('./fontFaces.ts')

class FakeFontFace {
  readonly family: string
  readonly url: string
  constructor(family: string, source: string) {
    this.family = family
    this.url = source.slice('url("'.length, -'")'.length)
  }
  load() {
    requests.push(this.url)
    return new Promise((resolve, reject) => {
      network[this.url] = { arrive: () => resolve(this), fail: () => reject(new Error('network')) }
      if (this.url.startsWith('data:')) resolve(this)
    })
  }
}
let requests: string[]
const stackOf = (...urls: string[]) => urls.map((url) => `"${added.find((face) => face.url === url)!.family}"`).join(', ')
const settle = () => vi.advanceTimersByTimeAsync(0)

beforeEach(async () => {
  vi.useFakeTimers()
  network = {}
  added = []
  requests = []
  vi.stubGlobal('FontFace', FakeFontFace)
  Object.defineProperty(document, 'fonts', { configurable: true, value: { add: (face: FakeFontFace) => added.push(face) } })
  vi.resetModules() // Forgets the fonts of the previous test.
  service = await import('./fontFaces.ts')
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  Reflect.deleteProperty(document, 'fonts')
})

const own = { display: 'data:lines', mask: 'data:plain' }
const custom = { display: 'custom', mask: 'custom', backup: own }

describe('loadModelFonts', () => {
  it('answers with the embedded fonts', async () => {
    expect(await service.loadModelFonts(own)).toEqual({
      display: stackOf('data:lines'),
      mask: stackOf('data:plain'),
    })
  })

  it('answers only once a custom font has arrived, with the font for missing glyphs after it', async () => {
    const done = vi.fn()
    const loading = service.loadModelFonts({ ...custom, missing: 'data:noto' }).then(done)
    await settle()
    expect(done).not.toHaveBeenCalled()
    network.custom.arrive()
    await loading
    const both = stackOf('custom', 'data:noto')
    expect(done).toHaveBeenCalledWith({ display: both, mask: both })
  })

  it('takes several fonts for missing glyphs, in order', async () => {
    const { display } = await service.loadModelFonts({ display: 'data:lines', mask: 'data:lines', missing: ['data:han', 'data:kana'] })
    expect(display).toBe(stackOf('data:lines', 'data:han', 'data:kana'))
  })

  it('uses the backup when a custom font fails, and does not wait for it again', async () => {
    const loading = service.loadModelFonts(custom)
    network.custom.fail()
    expect((await loading).display).toBe(stackOf('data:lines'))
    expect((await service.loadModelFonts(custom)).display).toBe(stackOf('data:lines'))
    expect(requests.filter((url) => url === 'custom')).toHaveLength(1)
  })

  it('uses the backup when the custom address is empty', async () => {
    const loading = service.loadModelFonts({ display: '', mask: '', missing: 'data:noto', backup: own })
    network['']?.fail()
    expect(await loading).toEqual({ display: stackOf('data:lines'), mask: stackOf('data:plain') })
  })

  it('uses the backup when a custom font is late, then the custom font once it arrives', async () => {
    const loading = service.loadModelFonts(custom)
    await vi.advanceTimersByTimeAsync(service.FONT_TIMEOUT_MS)
    expect((await loading).display).toBe(stackOf('data:lines'))
    network.custom.arrive()
    await settle()
    expect((await service.loadModelFonts(custom)).display).toBe(stackOf('custom'))
  })

  it('uses the browser font when nothing loads', async () => {
    const loading = service.loadModelFonts({ display: 'a', mask: 'a' })
    network.a.fail()
    expect(await loading).toEqual({ display: 'cursive', mask: 'cursive' })
  })
})

describe('tryFont', () => {
  it('tells when a font does not work, and tries again when asked again', async () => {
    const first = service.tryFont('custom')
    network.custom.fail()
    await expect(first).rejects.toThrow()
    const second = service.tryFont('custom')
    network.custom.arrive()
    await expect(second).resolves.toBeTruthy()
  })

  it('keeps a font that arrives late, even when the second try fails', async () => {
    const first = service.tryFont('custom')
    const { arrive } = network.custom
    await Promise.all([expect(first).rejects.toThrow(), vi.advanceTimersByTimeAsync(service.FONT_TIMEOUT_MS)])
    const second = service.tryFont('custom')
    arrive()
    await settle()
    network.custom.fail()
    await expect(second).rejects.toThrow()
    await expect(service.tryFont('custom')).resolves.toBeTruthy()
    expect((await service.loadModelFonts(custom)).display).toBe(stackOf('custom'))
  })

  it('leaves the font ready for practice', async () => {
    const trying = service.tryFont('custom')
    network.custom.arrive()
    await trying
    await service.loadModelFonts(custom)
    expect(requests).toEqual(['custom'])
  })

  it('never gives two fonts the same family, even after a failure', async () => {
    const failing = service.tryFont('custom')
    const { display } = await service.loadModelFonts({ display: 'data:lines', mask: 'data:lines' })
    network.custom.fail()
    await expect(failing).rejects.toThrow()
    const again = service.tryFont('custom')
    network.custom.arrive()
    expect(display).not.toContain(await again)
  })
})
