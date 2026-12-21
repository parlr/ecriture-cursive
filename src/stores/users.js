import { defineStore } from 'pinia'
import { computed, reactive, toRefs, watch } from 'vue'
import { useStorage } from './storage.js'

const KEY = 'users'

export const useUsersStore = defineStore('users', () => {
  const { load, save } = useStorage()
  const state = reactive(load(KEY, { users: [], currentId: null }))
  watch(state, () => save(KEY, state), { deep: true, flush: 'sync' })

  const current = computed(() => state.users.find((u) => u.id === state.currentId) ?? null)
  const hasUser = computed(() => current.value !== null)

  function addUser(name) {
    const trimmed = name.trim()
    if (!trimmed) return
    const user = { id: crypto.randomUUID(), name: trimmed, firstTry: 0, total: 0 }
    state.users.push(user)
    state.currentId = user.id
  }

  function renameCurrent(name) {
    const trimmed = name.trim()
    if (current.value && trimmed) current.value.name = trimmed
  }

  function removeUser(id) {
    state.users = state.users.filter((u) => u.id !== id)
    if (state.currentId === id) state.currentId = state.users[0]?.id ?? null
  }

  function select(id) {
    if (state.users.some((u) => u.id === id)) state.currentId = id
  }

  function recordResult({ firstTry }) {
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
