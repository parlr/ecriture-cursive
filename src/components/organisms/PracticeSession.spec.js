import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { useSettingsStore } from '@/stores/settings.js'
import { useUsersStore } from '@/stores/users.js'
import { setupApp } from './testing.js'
import PracticeSession from './PracticeSession.vue'

const TracingBoardStub = {
  name: 'TracingBoard',
  props: ['character', 'fonts'],
  emits: ['score', 'cleared'],
  template: '<div data-test="board">{{ character }}</div>',
  methods: { clear() {} },
}

function mountSession() {
  const { plugins } = setupApp()
  useSettingsStore().setCharacters('ab')
  const users = useUsersStore()
  users.addUser('Ulysse')
  const wrapper = mount(PracticeSession, {
    global: { plugins, stubs: { TracingBoard: TracingBoardStub } },
  })
  const board = () => wrapper.findComponent({ name: 'TracingBoard' })
  return { users, wrapper, board }
}

describe('PracticeSession', () => {
  it('starts with the first character', () => {
    const { board } = mountSession()
    expect(board().props('character')).toBe('a')
  })

  it('celebrates a first-try success and scores it', async () => {
    const { users, wrapper, board } = mountSession()
    board().vm.$emit('score', 0.86)
    await flushPromises()
    expect(wrapper.find('[role=status]').text()).toContain('86 %')
    expect(users.current).toMatchObject({ firstTry: 1, total: 1 })
  })

  it('moves to the next character after a success', async () => {
    const { wrapper, board } = mountSession()
    board().vm.$emit('score', 0.9)
    await flushPromises()
    await wrapper.find('[data-test=next]').trigger('click')
    expect(board().props('character')).toBe('b')
  })

  it('counts a success after clearing as not first try', async () => {
    const { users, board } = mountSession()
    board().vm.$emit('cleared')
    board().vm.$emit('score', 0.9)
    await flushPromises()
    expect(users.current).toMatchObject({ firstTry: 0, total: 1 })
  })

  it('skips a character and counts it', async () => {
    const { users, wrapper, board } = mountSession()
    await wrapper.find('[data-test=skip]').trigger('click')
    expect(board().props('character')).toBe('b')
    expect(users.current.total).toBe(1)
  })

  it('shows the position in the series', () => {
    const { wrapper } = mountSession()
    expect(wrapper.text()).toContain('practice-session-position(1,2)')
  })
})
