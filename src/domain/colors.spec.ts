import { describe, expect, it } from 'vitest'
import { DEFAULT_COLOR, THEME_COLORS, contrastWithWhite, themeColor } from './colors.ts'

describe('theme colors', () => {
  it('start with the default bright violet', () => {
    expect(THEME_COLORS[0]).toBe(DEFAULT_COLOR)
    expect(DEFAULT_COLOR).toBe('#6236ff')
  })

  it('all keep white text readable (WCAG AA, 4.5:1)', () => {
    for (const color of THEME_COLORS) expect(contrastWithWhite(color)).toBeGreaterThanOrEqual(4.5)
  })

  it('brightens a color saved before the palette changed', () => {
    expect(themeColor('#3b2fc9')).toBe('#6236ff')
    expect(themeColor('#be185d')).toBe('#db2777')
  })

  it('keeps a saved color that is still offered, and replaces an unknown one by the default', () => {
    expect(themeColor('#0f766e')).toBe('#0f766e')
    expect(themeColor('#ffff00')).toBe(DEFAULT_COLOR)
  })
})
