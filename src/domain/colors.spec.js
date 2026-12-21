import { describe, expect, it } from 'vitest'
import { DEFAULT_COLOR, THEME_COLORS, contrastWithWhite, isThemeColor } from './colors.js'

describe('theme colors', () => {
  it('start with the default indigo', () => {
    expect(THEME_COLORS[0]).toBe(DEFAULT_COLOR)
    expect(DEFAULT_COLOR).toBe('#3b2fc9')
  })

  it('all keep white text readable (WCAG AA, 4.5:1)', () => {
    for (const color of THEME_COLORS) expect(contrastWithWhite(color)).toBeGreaterThanOrEqual(4.5)
  })

  it('accept only the offered colors', () => {
    expect(isThemeColor('#be185d')).toBe(true)
    expect(isThemeColor('#ffff00')).toBe(false)
  })
})
