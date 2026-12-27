import { type InjectionKey, hasInjectionContext, inject } from 'vue'

const APP = 'ecriture-cursive'

/** Where the stores keep their state, by key. */
export interface AppStorage {
  /** The saved state completed by `fallback`, or `fallback` alone. */
  load<T>(key: string, fallback: T): T
  save(key: string, value: unknown): void
}

/** A PR preview shares its site, so its localStorage, with the real app: its keys get their own prefix. */
function storageKey(key: string): string {
  const preview = import.meta.env.VITE_PREVIEW
  return [APP, preview, key].filter(Boolean).join(':')
}

/** Injection key: an app can provide its own storage, such as a demo in the styleguide. */
export const STORAGE: InjectionKey<AppStorage> = Symbol('storage')

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(storageKey(key))
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback
  } catch {
    return fallback
  }
}

export function save(key: string, value: unknown): void {
  try {
    localStorage.setItem(storageKey(key), JSON.stringify(value))
  } catch {
    // Storage may be full or disabled: the app keeps working for this visit.
  }
}

const deviceStorage: AppStorage = { load, save }

/** Keeps data in memory only, starting from `seed` ({ key: value }). */
export function createMemoryStorage(seed: Record<string, unknown> = {}): AppStorage {
  const data: Record<string, unknown> = structuredClone(seed)
  return {
    load: <T>(key: string, fallback: T) => (key in data ? { ...fallback, ...structuredClone(data[key] as T) } : fallback),
    save: (key: string, value: unknown) => (data[key] = structuredClone(JSON.parse(JSON.stringify(value)))),
  }
}

/** The storage the current app provides, or the device's localStorage. */
export const useStorage = (): AppStorage => (hasInjectionContext() ? inject(STORAGE, deviceStorage) : deviceStorage)
