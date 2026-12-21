import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { DEFAULT_CHARACTERS } from '../domain/characters.js'
import { useSettingsStore } from './settings.js'

beforeEach(() => {
  localStorage.clear()
  setActivePinia(createPinia())
})

describe('settings store', () => {
  it('defaults to alphabetical order, all characters and the default font', () => {
    const store = useSettingsStore()
    expect(store.order).toBe('alphabetical')
    expect(store.characters).toBe(DEFAULT_CHARACTERS)
    expect(store.font).toEqual({ source: 'default' })
  })

  it('lists the characters to trace', () => {
    const store = useSettingsStore()
    store.setCharacters('a b é')
    expect(store.characterList).toEqual(['a', 'b', 'é'])
  })

  it('toggles a group of characters', () => {
    const store = useSettingsStore()
    store.toggleGroup('digits', false)
    expect(store.groups).toEqual({ uppercase: true, lowercase: true, digits: false })
  })

  it('uses a font from a web address', () => {
    const store = useSettingsStore()
    store.useFontUrl(' https://example.org/font.woff2 ')
    expect(store.font).toEqual({ source: 'url', url: 'https://example.org/font.woff2' })
  })

  it('uses a font from a file', () => {
    const store = useSettingsStore()
    store.useFontFile('ma-police.ttf', 'data:font/ttf;base64,AAAA')
    expect(store.font).toEqual({
      source: 'file',
      name: 'ma-police.ttf',
      url: 'data:font/ttf;base64,AAAA',
    })
  })

  it('keeps settings after a reload', () => {
    useSettingsStore().setOrder('random')
    setActivePinia(createPinia())
    expect(useSettingsStore().order).toBe('random')
  })
})
