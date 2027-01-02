import { createPinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp } from 'vue'
import { type AppStorage, STORAGE, createMemoryStorage, load, save } from './storage.ts'
import { useSettingsStore } from './settings.ts'
import { useUsersStore } from './users.ts'

beforeEach(() => localStorage.clear())

function appWith(storage: AppStorage) {
  const app = createApp({ render: () => null })
  const pinia = createPinia()
  app.use(pinia).provide(STORAGE, storage)
  return app
}

describe('the device storage', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('keeps the data of a PR preview apart from the real app, on the same site', () => {
    save('users', { currentId: 'real' })
    vi.stubEnv('VITE_PREVIEW', '28-fix-cjk-stricter-matching')
    expect(load('users', { currentId: null })).toEqual({ currentId: null })
    save('users', { currentId: 'preview' })
    vi.unstubAllEnvs()
    expect(load('users', { currentId: null })).toEqual({ currentId: 'real' })
  })
})

describe('createMemoryStorage', () => {
  it('reads its seed and keeps what is saved, in memory only', () => {
    const storage = createMemoryStorage({ settings: { threshold: 80 } })
    expect(storage.load('settings', { threshold: 95, order: 'alphabetical' })).toEqual({
      threshold: 80,
      order: 'alphabetical',
    })
    storage.save('users', { users: [] })
    expect(storage.load('users', null)).toEqual({ users: [] })
    expect(localStorage.length).toBe(0)
  })
})

describe('stores with a provided storage', () => {
  it('load their state from it and never touch localStorage', () => {
    const seed = { users: { users: [{ id: 'u', name: 'Léa', firstTry: 1, total: 2 }], currentId: 'u' } }
    const app = appWith(createMemoryStorage(seed))
    const users = app.runWithContext(() => useUsersStore())
    expect(users.current?.name).toBe('Léa')
    users.addUser('Noé')
    app.runWithContext(() => useSettingsStore()).setThreshold(85)
    expect(localStorage.length).toBe(0)
  })
})
