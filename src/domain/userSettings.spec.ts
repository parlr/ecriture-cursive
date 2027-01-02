import { describe, expect, it } from 'vitest'
import { DEFAULT_CHARACTERS } from './characters.ts'
import { DEFAULT_SETTINGS, forgetUser, readSettings, settingsFor, updateFor } from './userSettings.ts'

describe('user settings', () => {
  it('start from the defaults', () => {
    expect(DEFAULT_SETTINGS).toEqual({
      order: 'alphabetical',
      characters: DEFAULT_CHARACTERS,
      font: { source: 'default', address: '' },
      threshold: 95,
      locale: null,
      color: '#6236ff',
    })
    expect(settingsFor(readSettings({}), 'ulysse')).toEqual(DEFAULT_SETTINGS)
  })

  it('keep the settings saved per child', () => {
    const saved = { defaults: DEFAULT_SETTINGS, byUser: { lea: { threshold: 90 } } }
    expect(settingsFor(readSettings(saved), 'lea').threshold).toBe(90)
  })

  it('change one child only', () => {
    let state = readSettings({})
    state = updateFor(state, 'lea', { order: 'random' })
    expect(settingsFor(state, 'lea').order).toBe('random')
    expect(settingsFor(state, 'ulysse').order).toBe('alphabetical')
  })

  it('change the defaults when no child exists yet, such as the language on the first visit', () => {
    const state = updateFor(readSettings({}), null, { locale: 'en' })
    expect(settingsFor(state, 'ulysse').locale).toBe('en')
  })

  it('forget a removed child', () => {
    const state = updateFor(readSettings({}), 'lea', { threshold: 90 })
    expect(forgetUser(state, 'lea').byUser).toEqual({})
  })
})
