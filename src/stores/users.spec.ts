import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { useUsersStore } from './users.ts'

beforeEach(() => {
  localStorage.clear()
  setActivePinia(createPinia())
})

describe('users store', () => {
  it('starts without any user', () => {
    const store = useUsersStore()
    expect(store.hasUser).toBe(false)
    expect(store.current).toBeNull()
  })

  it('adds a user and makes it current', () => {
    const store = useUsersStore()
    store.addUser('  Ulysse ')
    expect(store.current).toMatchObject({ name: 'Ulysse', firstTry: 0, total: 0 })
  })

  it('ignores a blank name', () => {
    const store = useUsersStore()
    store.addUser('   ')
    expect(store.users).toHaveLength(0)
  })

  it('selects another user', () => {
    const store = useUsersStore()
    store.addUser('Ulysse')
    const ulysse = store.current!.id
    store.addUser('Léa')
    store.select(ulysse)
    expect(store.current?.name).toBe('Ulysse')
  })

  it('counts a first-try success', () => {
    const store = useUsersStore()
    store.addUser('Ulysse')
    store.recordResult({ firstTry: true })
    store.recordResult({ firstTry: false })
    expect(store.current).toMatchObject({ firstTry: 1, total: 2 })
  })

  it('resets the score of the current user', () => {
    const store = useUsersStore()
    store.addUser('Ulysse')
    store.recordResult({ firstTry: true })
    store.resetScore()
    expect(store.current).toMatchObject({ firstTry: 0, total: 0 })
  })

  it('keeps users after a reload', () => {
    useUsersStore().addUser('Ulysse')
    setActivePinia(createPinia())
    expect(useUsersStore().current?.name).toBe('Ulysse')
  })

  it('removes a user, and the first one left becomes current', () => {
    const store = useUsersStore()
    store.addUser('Ulysse')
    store.addUser('Léa')
    store.removeUser(store.current!.id)
    expect(store.users.map((u) => u.name)).toEqual(['Ulysse'])
    expect(store.current?.name).toBe('Ulysse')
    store.removeUser(store.current!.id)
    expect(store.current).toBeNull()
  })

  it('keeps the current user when removing another one', () => {
    const store = useUsersStore()
    store.addUser('Ulysse')
    const ulysse = store.current!.id
    store.addUser('Léa')
    store.select(ulysse)
    store.removeUser(store.users[1].id)
    expect(store.current?.name).toBe('Ulysse')
  })

  it('renames the current user', () => {
    const store = useUsersStore()
    store.addUser('Ulyse')
    store.renameCurrent(' Ulysse ')
    expect(store.current?.name).toBe('Ulysse')
  })
})
