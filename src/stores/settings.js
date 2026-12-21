import { defineStore } from 'pinia'
import { computed, reactive, toRefs, watch } from 'vue'
import {
  CHARACTER_GROUPS,
  DEFAULT_CHARACTERS,
  hasGroup,
  parseCharacters,
  toggleGroup as toggleGroupIn,
} from '../domain/characters.js'
import { resolveLocale } from '../domain/locales.js'
import { DEFAULT_THRESHOLD, clampThreshold } from '../domain/threshold.js'
import { useStorage } from './storage.js'

const KEY = 'settings'

export const useSettingsStore = defineStore('settings', () => {
  const { load, save } = useStorage()
  const state = reactive(
    load(KEY, {
      order: 'alphabetical',
      characters: DEFAULT_CHARACTERS,
      font: { source: 'default' },
      threshold: DEFAULT_THRESHOLD,
      locale: null,
    }),
  )
  watch(state, () => save(KEY, state), { deep: true, flush: 'sync' })

  const characterList = computed(() => parseCharacters(state.characters))
  const groups = computed(() =>
    Object.fromEntries(Object.keys(CHARACTER_GROUPS).map((g) => [g, hasGroup(state.characters, g)])),
  )

  const activeLocale = computed(() => resolveLocale(state.locale, globalThis.navigator?.language))

  const setOrder = (order) => (state.order = order)
  const setCharacters = (text) => (state.characters = text)
  const toggleGroup = (group, enabled) =>
    (state.characters = toggleGroupIn(state.characters, group, enabled))
  const setThreshold = (percent) => (state.threshold = clampThreshold(percent))
  const setLocale = (code) => (state.locale = code)
  const useDefaultFont = () => (state.font = { source: 'default' })
  const useFontUrl = (url) => (state.font = { source: 'url', url: url.trim() })
  const useFontFile = (name, url) => (state.font = { source: 'file', name, url })

  return {
    ...toRefs(state),
    characterList,
    groups,
    activeLocale,
    setOrder,
    setThreshold,
    setLocale,
    setCharacters,
    toggleGroup,
    useDefaultFont,
    useFontUrl,
    useFontFile,
  }
})
