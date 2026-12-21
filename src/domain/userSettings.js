import { DEFAULT_CHARACTERS } from './characters.js'
import { DEFAULT_COLOR } from './colors.js'
import { DEFAULT_THRESHOLD } from './threshold.js'

export const DEFAULT_SETTINGS = {
  order: 'alphabetical',
  characters: DEFAULT_CHARACTERS,
  font: { source: 'default' },
  threshold: DEFAULT_THRESHOLD,
  locale: null,
  color: DEFAULT_COLOR,
}

const pickSettings = (raw) =>
  Object.fromEntries(Object.keys(DEFAULT_SETTINGS).filter((k) => k in raw).map((k) => [k, raw[k]]))

/**
 * Reads saved settings. Version 0.4 and earlier kept one set for the device:
 * it becomes the defaults, so every existing child keeps it.
 */
export function migrate(raw = {}) {
  return {
    defaults: { ...DEFAULT_SETTINGS, ...pickSettings(raw), ...raw.defaults },
    byUser: { ...raw.byUser },
  }
}

export const settingsFor = (state, userId) => ({ ...state.defaults, ...state.byUser[userId] })

/** Changes one child's settings, or the defaults when there is no child yet. */
export function updateFor(state, userId, patch) {
  if (!userId) return { ...state, defaults: { ...state.defaults, ...patch } }
  return { ...state, byUser: { ...state.byUser, [userId]: { ...state.byUser[userId], ...patch } } }
}
