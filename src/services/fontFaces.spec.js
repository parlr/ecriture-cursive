import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// jsdom has no FontFace: this one accepts every font except those that contain "broken".
let added
let service

class FakeFontFace {
  constructor(family, source) {
    this.family = family
    this.url = source.slice('url("'.length, -'")'.length)
  }
  async load() {
    if (this.url.includes('broken')) throw new Error('Not a font')
    return this
  }
}
const familyOf = (url) => added.find((face) => face.url === url).family

beforeEach(async () => {
  added = []
  vi.stubGlobal('FontFace', FakeFontFace)
  Object.defineProperty(document, 'fonts', { configurable: true, value: { add: (face) => added.push(face) } })
  vi.resetModules() // Forgets the fonts of the previous test.
  service = await import('./fontFaces.js')
})
afterEach(() => {
  vi.unstubAllGlobals()
  delete document.fonts
})

describe('loadModelFonts', () => {
  it('answers with the loaded fonts, the one for missing glyphs last', async () => {
    expect(await service.loadModelFonts({ display: 'lines', mask: 'plain', missing: 'noto' })).toEqual({
      display: `"${familyOf('lines')}", "${familyOf('noto')}"`,
      mask: `"${familyOf('plain')}", "${familyOf('noto')}"`,
    })
  })

  it('loads each file only once', async () => {
    await service.loadModelFonts({ display: 'a', mask: 'a' })
    await service.loadModelFonts({ display: 'a', mask: 'b' })
    expect(added.map((face) => face.url)).toEqual(['a', 'b'])
  })

  it('uses the browser font when a font does not load', async () => {
    expect(await service.loadModelFonts({ display: 'broken', mask: 'plain' })).toEqual({
      display: 'cursive',
      mask: 'cursive',
    })
  })

  it('never gives two fonts the same family, even after a failure', async () => {
    await service.loadModelFonts({ display: 'broken', mask: 'good' })
    const { display, mask } = await service.loadModelFonts({ display: 'other', mask: 'good' })
    expect(display).not.toBe(mask)
  })
})

describe('embedFont', () => {
  const answer = (text, status = 200) => {
    const blob = async () => new Blob([text], { type: 'font/woff2' })
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: status === 200, status, blob })))
  }

  it('downloads the font of a web address into a data URL', async () => {
    answer('abc')
    expect(await service.embedFont('https://example.org/f.woff2')).toBe(`data:font/woff2;base64,${btoa('abc')}`)
  })

  it('refuses an address that answers with an error', async () => {
    answer('Not found', 404)
    await expect(service.embedFont('https://example.org/f.woff2')).rejects.toThrow('404')
  })

  it('gives up on an address that never answers', async () => {
    const timeout = vi.spyOn(AbortSignal, 'timeout')
    answer('abc')
    await service.embedFont('https://example.org/f.woff2')
    expect(timeout).toHaveBeenCalledWith(service.DOWNLOAD_TIMEOUT_MS)
    expect(fetch.mock.calls[0][1].signal).toBe(timeout.mock.results[0].value)
  })

  it('takes a file already read, without the network', async () => {
    answer('abc')
    expect(await service.embedFont('data:font/ttf;base64,AAAA')).toBe('data:font/ttf;base64,AAAA')
    expect(fetch).not.toHaveBeenCalled()
  })

  it('refuses a file that is not a font', async () => {
    await expect(service.embedFont('data:broken')).rejects.toThrow('Not a font')
  })
})
