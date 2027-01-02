import { defineStore } from 'pinia'
import { computed, reactive, toRefs, watch } from 'vue'
import type { PracticeResult } from '../domain/practice.ts'
import type { User } from '../domain/users.ts'
import { useStorage } from './storage.ts'

const KEY = 'users'

interface UsersState {
  users: User[]
  currentId: string | null
}

export const useUsersStore = defineStore('users', () => {
  const { load, save } = useStorage()
  const state = reactive(load<UsersState>(KEY, { users: [], currentId: null }))
  watch(state, () => save(KEY, state), { deep: true, flush: 'sync' })

  const current = computed(() => state.users.find((u) => u.id === state.currentId) ?? null)
  const hasUser = computed(() => current.value !== null)

  function addUser(name: string) {
    const trimmed = name.trim()
    if (!trimmed) return
    const user: User = { id: crypto.randomUUID(), name: trimmed, firstTry: 0, total: 0 }
    state.users.push(user)
    state.currentId = user.id
  }

  function renameCurrent(name: string) {
    const trimmed = name.trim()
    if (current.value && trimmed) current.value.name = trimmed
  }

  function removeUser(id: string) {
    state.users = state.users.filter((u) => u.id !== id)
    if (state.currentId === id) state.currentId = state.users[0]?.id ?? null
  }

  function select(id: string) {
    if (state.users.some((u) => u.id === id)) state.currentId = id
  }

  function recordResult({ firstTry }: PracticeResult) {
    if (!current.value) return
    current.value.total++
    if (firstTry) current.value.firstTry++
  }

  function resetScore() {
    if (!current.value) return
    current.value.firstTry = 0
    current.value.total = 0
  }

  return {
    ...toRefs(state),
    current,
    hasUser,
    addUser,
    removeUser,
    renameCurrent,
    select,
    recordResult,
    resetScore,
  }
})
