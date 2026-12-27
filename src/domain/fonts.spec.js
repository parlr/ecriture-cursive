import { describe, expect, it } from 'vitest'
import { FONT_FILES, modelFontUrls } from './fonts.js'

const DEFAULT = { source: 'default' }
const CUSTOM = { source: 'url', url: 'https://example.org/f.woff2' }
const MARELLE = { display: FONT_FILES.marelleLignes, mask: FONT_FILES.marelle }
const noto = (script) => ({ display: FONT_FILES[script], mask: FONT_FILES[script] })

describe('FONT_FILES', () => {
  it('embeds every font in the app, so none needs the network', () => {
    const files = Object.values(FONT_FILES)
    expect(new Set(files).size).toBe(5)
    for (const file of files) expect(file).toMatch(/^data:font\/woff2;base64,/)
  })
})

describe('modelFontUrls', () => {
  it('shows Marelle LIGNES and grades against plain Marelle by default', () => {
    expect(modelFontUrls(DEFAULT)).toEqual(MARELLE)
  })

  it('shows and grades a Chinese, Japanese or Korean character in its Noto Serif subset', () => {
    expect(modelFontUrls(DEFAULT, '水')).toEqual(noto('han'))
    expect(modelFontUrls(DEFAULT, 'あ')).toEqual(noto('kana'))
    expect(modelFontUrls(DEFAULT, 'ㄱ')).toEqual(noto('hangul'))
  })

  it('uses a custom font for both display and grading, with Marelle as backup if it does not load', () => {
    expect(modelFontUrls(CUSTOM, 'a')).toEqual({ display: CUSTOM.url, mask: CUSTOM.url, backup: MARELLE })
  })

  it('completes a custom font with Noto Serif for CJK, which is also its backup', () => {
    expect(modelFontUrls(CUSTOM, '水')).toEqual({
      display: CUSTOM.url,
      mask: CUSTOM.url,
      missing: FONT_FILES.han,
      backup: noto('han'),
    })
  })
})
