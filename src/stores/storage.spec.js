import { createPinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { createApp } from 'vue'
import { STORAGE, createMemoryStorage } from './storage.js'
import { useSettingsStore } from './settings.js'
import { useUsersStore } from './users.js'

beforeEach(() => localStorage.clear())

function appWith(storage) {
  const app = createApp({ render: () => null })
  const pinia = createPinia()
  app.use(pinia).provide(STORAGE, storage)
  return app
}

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
    expect(users.current.name).toBe('Léa')
    users.addUser('Noé')
    app.runWithContext(() => useSettingsStore()).setThreshold(85)
    expect(localStorage.length).toBe(0)
  })
})
