import { DEFAULT_CHARACTERS } from './characters.js'
import { DEFAULT_COLOR } from './colors.js'
import { DEFAULT_FONT } from './fonts.js'
import { DEFAULT_THRESHOLD } from './threshold.js'

export const DEFAULT_SETTINGS = {
  order: 'alphabetical',
  characters: DEFAULT_CHARACTERS,
  font: DEFAULT_FONT,
  threshold: DEFAULT_THRESHOLD,
  locale: null,
  color: DEFAULT_COLOR,
}

/** Reads saved settings: the defaults, then each child's changes to them. */
export const readSettings = (raw = {}) => ({
  defaults: { ...DEFAULT_SETTINGS, ...raw.defaults },
  byUser: { ...raw.byUser },
})

export const settingsFor = (state, userId) => ({ ...state.defaults, ...state.byUser[userId] })

/** Changes one child's settings, or the defaults when there is no child yet. */
export function updateFor(state, userId, patch) {
  if (!userId) return { ...state, defaults: { ...state.defaults, ...patch } }
  return { ...state, byUser: { ...state.byUser, [userId]: { ...state.byUser[userId], ...patch } } }
}

/** Drops the settings of a removed child. */
export function forgetUser(state, userId) {
  const { [userId]: _, ...byUser } = state.byUser
  return { ...state, byUser }
}
