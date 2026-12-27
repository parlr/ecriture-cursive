import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_CHARACTERS } from '../domain/characters.js'
import { useSettingsStore } from './settings.js'
import { useUsersStore } from './users.js'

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
    expect(store.threshold).toBe(95)
    expect(store.locale).toBeNull()
    expect(store.color).toBe('#6236ff')
  })

  it('keeps settings for each child', () => {
    const users = useUsersStore()
    const store = useSettingsStore()
    users.addUser('Ulysse')
    store.setThreshold(85)
    store.setLocale('en')
    users.addUser('Léa')
    expect(store.threshold).toBe(95)
    store.setOrder('random')
    users.select(users.users[0].id)
    expect(store).toMatchObject({ threshold: 85, locale: 'en', order: 'alphabetical' })
  })

  it('takes the language chosen before the first child exists', () => {
    const store = useSettingsStore()
    store.setLocale('en')
    useUsersStore().addUser('Ulysse')
    expect(store.activeLocale).toBe('en')
  })

  it('offers only readable theme colors', () => {
    const store = useSettingsStore()
    store.setColor('#db2777')
    expect(store.color).toBe('#db2777')
    store.setColor('#ffff00')
    expect(store.color).toBe('#db2777')
  })

  it('restores each child settings on the next visit', () => {
    useUsersStore().addUser('Ulysse')
    useSettingsStore().setThreshold(88)
    setActivePinia(createPinia())
    expect(useSettingsStore().threshold).toBe(88)
  })

  it('sets the success threshold inside 80-99 %', () => {
    const store = useSettingsStore()
    store.setThreshold(85)
    expect(store.threshold).toBe(85)
    store.setThreshold(120)
    expect(store.threshold).toBe(99)
  })

  it('chooses a locale', () => {
    const store = useSettingsStore()
    store.setLocale('en')
    expect(store.locale).toBe('en')
    expect(store.activeLocale).toBe('en')
  })

  it('follows the browser language until a locale is chosen', () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-US')
    expect(useSettingsStore().activeLocale).toBe('en')
    vi.restoreAllMocks()
  })

  it('lists the characters to trace', () => {
    const store = useSettingsStore()
    store.setCharacters('a b é')
    expect(store.characterList).toEqual(['a', 'b', 'é'])
  })

  it('toggles a group of characters', () => {
    const store = useSettingsStore()
    store.toggleGroup('digits', false)
    expect(store.groups).toEqual({
      uppercase: true,
      lowercase: true,
      digits: false,
      chinese: false,
      hiragana: false,
      katakana: false,
      hangul: false,
    })
  })

  it('adds a whole script, such as hangul', () => {
    const store = useSettingsStore()
    store.toggleGroup('hangul', true)
    expect(store.groups.hangul).toBe(true)
    expect(store.characterList.at(-1)).toBe('ㅣ')
  })

  it('keeps a font from a web address, with its data', () => {
    const store = useSettingsStore()
    store.useFontUrl(' https://example.org/font.woff2 ', 'data:font/woff2;base64,AAAA')
    expect(store.font).toEqual({
      source: 'url',
      url: 'https://example.org/font.woff2',
      data: 'data:font/woff2;base64,AAAA',
    })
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

  it('forgets the settings of a removed child', () => {
    const users = useUsersStore()
    users.addUser('Léa')
    const lea = users.current.id
    const store = useSettingsStore()
    store.setThreshold(85)
    store.forgetUser(lea)
    users.addUser('Noé')
    expect(store.threshold).toBe(95)
    expect(JSON.parse(localStorage.getItem('ecriture-cursive:settings')).byUser).toEqual({})
  })
})
