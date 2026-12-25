import { hasInjectionContext, inject } from 'vue'

const APP = 'ecriture-cursive'

/** A PR preview shares its site, so its localStorage, with the real app: its keys get their own prefix. */
function storageKey(key) {
  const preview = import.meta.env.VITE_PREVIEW
  return [APP, preview, key].filter(Boolean).join(':')
}

/** Injection key: an app can provide its own storage, such as a demo in the styleguide. */
export const STORAGE = Symbol('storage')

export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(storageKey(key))
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback
  } catch {
    return fallback
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(storageKey(key), JSON.stringify(value))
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
