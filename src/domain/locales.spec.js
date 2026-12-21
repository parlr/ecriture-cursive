import { describe, expect, it } from 'vitest'
import { LOCALES, resolveLocale } from './locales.js'

describe('locales', () => {
  it('offers French and English with their flags', () => {
    expect(LOCALES).toEqual([
      { code: 'fr', flag: '🇫🇷', name: 'Français' },
      { code: 'en', flag: '🇬🇧', name: 'English' },
    ])
  })

  it('prefers the chosen locale over the browser one', () => {
    expect(resolveLocale('en', 'fr-FR')).toBe('en')
  })

  it('follows the browser when nothing is chosen', () => {
    expect(resolveLocale(null, 'en-GB')).toBe('en')
    expect(resolveLocale(null, 'fr-CA')).toBe('fr')
  })

  it('falls back to French for an unknown language', () => {
    expect(resolveLocale('de', 'es-ES')).toBe('fr')
    expect(resolveLocale(null, undefined)).toBe('fr')
  })
})
