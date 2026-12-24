import { describe, expect, it } from 'vitest'
import { modelFontUrls } from './fonts.js'

describe('modelFontUrls', () => {
  it('shows Marelle LIGNES and grades against plain Marelle by default', () => {
    expect(modelFontUrls({ source: 'default' }, '/app/')).toEqual({
      display: '/app/fonts/MarelleLIGNES-Regular.woff2',
      mask: '/app/fonts/Marelle-Regular.woff2',
    })
  })

  it('uses a custom font for both display and grading', () => {
    const font = { source: 'url', url: 'https://example.org/f.woff2' }
    expect(modelFontUrls(font, '/')).toEqual({
      display: 'https://example.org/f.woff2',
      mask: 'https://example.org/f.woff2',
    })
  })

  it('shows and grades a Chinese, Japanese or Korean character in its Noto Serif subset', () => {
    const noto = (name) => ({ display: `/app/fonts/${name}`, mask: `/app/fonts/${name}` })
    expect(modelFontUrls({ source: 'default' }, '/app/', '水')).toEqual(noto('NotoSerifTC-subset.woff2'))
    expect(modelFontUrls({ source: 'default' }, '/app/', 'あ')).toEqual(noto('NotoSerifJP-subset.woff2'))
    expect(modelFontUrls({ source: 'default' }, '/app/', 'ㄱ')).toEqual(noto('NotoSerifKR-subset.woff2'))
  })

  it('keeps a custom font for CJK, with Noto Serif as fallback for missing glyphs', () => {
    const font = { source: 'url', url: 'https://example.org/f.woff2' }
    expect(modelFontUrls(font, '/', '水')).toEqual({
      display: 'https://example.org/f.woff2',
      mask: 'https://example.org/f.woff2',
      fallback: '/fonts/NotoSerifTC-subset.woff2',
    })
  })
})
