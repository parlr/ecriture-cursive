import { hasInjectionContext, inject } from 'vue'

const PREFIX = 'ecriture-cursive:'

/** Injection key: an app can provide its own storage, such as a demo in the styleguide. */
export const STORAGE = Symbol('storage')

export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback
  } catch {
    return fallback
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    // Storage may be full or disabled: the app keeps working for this visit.
  }
}

const deviceStorage = { load, save }

/** Keeps data in memory only, starting from `seed` ({ key: value }). */
export function createMemoryStorage(seed = {}) {
  const data = structuredClone(seed)
  return {
    load: (key, fallback) => (key in data ? { ...fallback, ...structuredClone(data[key]) } : fallback),
    save: (key, value) => (data[key] = structuredClone(JSON.parse(JSON.stringify(value)))),
  }
}

/** The storage the current app provides, or the device's localStorage. */
export const useStorage = () => (hasInjectionContext() ? inject(STORAGE, deviceStorage) : deviceStorage)
