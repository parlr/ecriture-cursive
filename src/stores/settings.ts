import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import {
  CHARACTER_GROUPS,
  type CharacterGroup,
  type CharacterOrder,
  hasGroup,
  parseCharacters,
  toggleGroup as toggleGroupIn,
} from '../domain/characters.ts'
import { isThemeColor, themeColor } from '../domain/colors.ts'
import { activeFont } from '../domain/fonts.ts'
import { type LocaleCode, resolveLocale } from '../domain/locales.ts'
import { clampThreshold } from '../domain/threshold.ts'
import { type SavedSettings, type Settings, forgetUser, readSettings, settingsFor, updateFor } from '../domain/userSettings.ts'
import { useStorage } from './storage.ts'
import { useUsersStore } from './users.ts'

const KEY = 'settings'

/** Settings of the current child; before the first child exists, the defaults. */
export const useSettingsStore = defineStore('settings', () => {
  const { load, save } = useStorage()
  const users = useUsersStore()
  const state = ref(readSettings(load<SavedSettings>(KEY, {})))
  watch(state, () => save(KEY, state.value), { deep: true, flush: 'sync' })

  const current = computed(() => settingsFor(state.value, users.currentId))
  const update = (patch: Partial<Settings>) => (state.value = updateFor(state.value, users.currentId, patch))
  const field = <K extends keyof Settings>(name: K) => computed(() => current.value[name])

  const characters = field('characters')
  const characterList = computed(() => parseCharacters(characters.value))
  const groups = computed(() => {
    const names = Object.keys(CHARACTER_GROUPS) as CharacterGroup[]
    return Object.fromEntries(names.map((g) => [g, hasGroup(characters.value, g)])) as Record<CharacterGroup, boolean>
  })

  const savedFont = field('font')
  const font = computed(() => activeFont(savedFont.value))
  const fontAddress = computed(() => savedFont.value.address ?? '')

  const locale = field('locale')
  const activeLocale = computed(() => resolveLocale(locale.value, globalThis.navigator?.language))

  return {
    order: field('order'),
    characters,
    font,
    fontAddress,
    threshold: field('threshold'),
    locale,
    color: computed(() => themeColor(current.value.color)),
    characterList,
    groups,
    activeLocale,
    forgetUser: (userId: string) => (state.value = forgetUser(state.value, userId)),
    setOrder: (order: CharacterOrder) => update({ order }),
    setCharacters: (text: string) => update({ characters: text }),
    toggleGroup: (group: CharacterGroup, enabled: boolean) => update({ characters: toggleGroupIn(characters.value, group, enabled) }),
    setThreshold: (percent: number) => update({ threshold: clampThreshold(percent) }),
    setLocale: (code: LocaleCode) => update({ locale: code }),
    setColor: (color: string) => isThemeColor(color) && update({ color }),
    useDefaultFont: () => update({ font: { source: 'default', address: fontAddress.value } }),
    useFontUrl: (url: string) => update({ font: { source: 'url', address: url.trim() } }),
  }
})
