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
})
