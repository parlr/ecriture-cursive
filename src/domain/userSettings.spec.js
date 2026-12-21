import { describe, expect, it } from 'vitest'
import { DEFAULT_CHARACTERS } from './characters.js'
import { DEFAULT_SETTINGS, migrate, settingsFor, updateFor } from './userSettings.js'

describe('user settings', () => {
  it('start from the defaults', () => {
    expect(DEFAULT_SETTINGS).toEqual({
      order: 'alphabetical',
      characters: DEFAULT_CHARACTERS,
      font: { source: 'default' },
      threshold: 95,
      locale: null,
      color: '#3b2fc9',
    })
    expect(settingsFor(migrate({}), 'ulysse')).toEqual(DEFAULT_SETTINGS)
  })

  it('turn the old device-wide settings into the defaults of every child', () => {
    const state = migrate({ order: 'random', threshold: 85, locale: 'en' })
    expect(settingsFor(state, 'ulysse')).toMatchObject({ order: 'random', threshold: 85, locale: 'en' })
    expect(settingsFor(state, 'lea')).toMatchObject({ order: 'random', threshold: 85, locale: 'en' })
  })

  it('keep the settings saved per child', () => {
    const saved = { defaults: DEFAULT_SETTINGS, byUser: { lea: { threshold: 90 } } }
    expect(settingsFor(migrate(saved), 'lea').threshold).toBe(90)
  })

  it('change one child only', () => {
    let state = migrate({})
    state = updateFor(state, 'lea', { order: 'random' })
    expect(settingsFor(state, 'lea').order).toBe('random')
    expect(settingsFor(state, 'ulysse').order).toBe('alphabetical')
  })

  it('change the defaults when no child exists yet, such as the language on the first visit', () => {
    const state = updateFor(migrate({}), null, { locale: 'en' })
    expect(settingsFor(state, 'ulysse').locale).toBe('en')
  })
})
