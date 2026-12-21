import { describe, expect, it } from 'vitest'
import { possessive } from './names.js'

describe('possessive', () => {
  it('elides "de" before a vowel or a mute h in French', () => {
    expect(possessive('Ulysse', 'fr')).toBe('d’Ulysse')
    expect(possessive('Élise', 'fr')).toBe('d’Élise')
    expect(possessive('Hugo', 'fr')).toBe('d’Hugo')
    expect(possessive('Léa', 'fr')).toBe('de Léa')
  })

  it('keeps the name alone in English', () => {
    expect(possessive('Ulysse', 'en')).toBe('Ulysse')
  })
})
