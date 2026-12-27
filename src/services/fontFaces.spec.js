import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// jsdom has no FontFace: each test answers for the network through `network[url]`.
let network
let added
let service

class FakeFontFace {
  constructor(family, source) {
    this.family = family
    this.url = source.slice('url("'.length, -'")'.length)
  }
  load() {
    requests.push(this.url)
    return new Promise((resolve, reject) => {
      network[this.url] = { arrive: () => resolve(this), fail: () => reject(new Error('network')) }
    })
  }
}
let requests

beforeEach(async () => {
  network = {}
  added = []
  requests = []
  vi.stubGlobal('FontFace', FakeFontFace)
  Object.defineProperty(document, 'fonts', { configurable: true, value: { add: (face) => added.push(face) } })
  vi.resetModules() // Forgets the fonts of the previous test.
  service = await import('./fontFaces.js')
})
afterEach(() => {
  vi.unstubAllGlobals()
  delete document.fonts
})

describe('loadFontFace', () => {
  it('never gives two fonts the same family, even after a failure', async () => {
    const bad = service.loadFontFace('bad')
    const good = service.loadFontFace('good')
    network.bad.fail()
    network.good.arrive()
    await expect(bad).rejects.toThrow()
    const other = service.loadFontFace('other')
    network.other.arrive()
    expect(await other).not.toBe(await good)
  })
})
