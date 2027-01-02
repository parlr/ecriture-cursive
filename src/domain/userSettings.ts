import { type CharacterOrder, DEFAULT_CHARACTERS } from './characters.ts'
import { DEFAULT_COLOR } from './colors.ts'
import { DEFAULT_FONT, type SavedFont } from './fonts.ts'
import type { LocaleCode } from './locales.ts'
import { DEFAULT_THRESHOLD } from './threshold.ts'

export interface Settings {
  order: CharacterOrder
  characters: string
  font: SavedFont
  threshold: number
  /** Null until chosen: the app then follows the browser. */
  locale: LocaleCode | null
  color: string
}

/** The settings of every child, as the device saves them. */
export interface SettingsState {
  defaults: Settings
  byUser: Record<string, Partial<Settings>>
}

/** What an earlier visit saved: any part of it may be missing. */
export interface SavedSettings {
  defaults?: Partial<Settings>
  byUser?: SettingsState['byUser']
}

export const DEFAULT_SETTINGS: Settings = {
  order: 'alphabetical',
  characters: DEFAULT_CHARACTERS,
  font: DEFAULT_FONT,
  threshold: DEFAULT_THRESHOLD,
  locale: null,
  color: DEFAULT_COLOR,
}

/** Reads saved settings: the defaults, then each child's changes to them. */
export const readSettings = (raw: SavedSettings = {}): SettingsState => ({
  defaults: { ...DEFAULT_SETTINGS, ...raw.defaults },
  byUser: { ...raw.byUser },
})

export const settingsFor = (state: SettingsState, userId: string | null): Settings => ({
  ...state.defaults,
  ...(userId === null ? {} : state.byUser[userId]),
})

/** Changes one child's settings, or the defaults when there is no child yet. */
export function updateFor(state: SettingsState, userId: string | null, patch: Partial<Settings>): SettingsState {
  if (!userId) return { ...state, defaults: { ...state.defaults, ...patch } }
  return { ...state, byUser: { ...state.byUser, [userId]: { ...state.byUser[userId], ...patch } } }
}

/** Drops the settings of a removed child. */
export function forgetUser(state: SettingsState, userId: string): SettingsState {
  const { [userId]: _, ...byUser } = state.byUser
  return { ...state, byUser }
}
