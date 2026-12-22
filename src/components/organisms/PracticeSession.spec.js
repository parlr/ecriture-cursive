import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useSettingsStore } from '@/stores/settings.js'
import { useUsersStore } from '@/stores/users.js'
import { setupApp } from './testing.js'
import PracticeSession from './PracticeSession.vue'

const TracingBoardStub = {
  name: 'TracingBoard',
  props: ['character', 'fonts'],
  emits: ['score', 'cleared', 'stroke', 'undone'],
  template: '<div data-test="board">{{ character }}</div>',
  data: () => ({ checks: 0, clears: 0, undos: 0 }),
  methods: { clear() { this.clears++ }, check() { this.checks++ }, undo() { this.undos++ } },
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
    board().vm.$emit('score', 0.96)
    await flushPromises()
    expect(wrapper.find('[role=status]').text()).toContain('96 %')
    expect(users.current).toMatchObject({ firstTry: 1, total: 1 })
  })

  it('moves to the next character after a success', async () => {
    const { wrapper, board } = mountSession()
    board().vm.$emit('score', 0.96)
    await flushPromises()
    await wrapper.find('[data-test=next]').trigger('click')
    expect(board().props('character')).toBe('b')
  })

  it('counts a success after clearing as not first try', async () => {
    const { users, board } = mountSession()
    board().vm.$emit('cleared')
    board().vm.$emit('score', 0.96)
    await flushPromises()
    expect(users.current).toMatchObject({ firstTry: 0, total: 1 })
  })

  it('skips a character and counts it', async () => {
    const { users, wrapper, board } = mountSession()
    await wrapper.find('[data-test=skip]').trigger('click')
    expect(board().props('character')).toBe('b')
    expect(users.current.total).toBe(1)
  })

  it('asks to write the character, named in uppercase', () => {
    const { wrapper } = mountSession()
    expect(wrapper.find('h2').text()).toContain('practice-session-prompt')
    expect(wrapper.find('h2 button').text()).toContain('A')
  })

  it('switches to the character picked in the list', async () => {
    const { wrapper, board } = mountSession()
    await wrapper.find('h2 button').trigger('click')
    expect(wrapper.find('[role=dialog]').exists()).toBe(true)
    const b = wrapper.findAll('[data-test=character]').find((c) => c.text() === 'b')
    await b.trigger('click')
    expect(board().props('character')).toBe('b')
    expect(wrapper.find('[role=dialog]').exists()).toBe(false)
  })

  it('no longer shows the position or the attempt', () => {
    const { wrapper } = mountSession()
    expect(wrapper.text()).not.toContain('practice-session-position')
    expect(wrapper.text()).not.toContain('practice-session-attempt')
  })

  it('checks the drawing only when asked, once there is a stroke', async () => {
    const { wrapper, board } = mountSession()
    const check = () => wrapper.find('[data-test=check]')
    expect(check().attributes('disabled')).toBeDefined()
    board().vm.$emit('stroke')
    await flushPromises()
    await check().trigger('click')
    expect(board().vm.checks).toBe(1)
  })

  it('under the 95 % default threshold, asks to clear and try again and disables check', async () => {
    const { wrapper, board } = mountSession()
    board().vm.$emit('stroke')
    board().vm.$emit('score', 0.9)
    await flushPromises()
    expect(wrapper.find('[role=status]').text()).toContain('practice-session-try-again')
    expect(wrapper.find('[data-test=check]').attributes('disabled')).toBeDefined()
    board().vm.$emit('stroke')
    await flushPromises()
    expect(wrapper.find('[data-test=check]').attributes('disabled')).toBeUndefined()
  })

  it('on success, replaces skip and check with a wide next button', async () => {
    const { wrapper, board } = mountSession()
    board().vm.$emit('score', 0.97)
    await flushPromises()
    expect(wrapper.find('[data-test=skip]').exists()).toBe(false)
    expect(wrapper.find('[data-test=next]').exists()).toBe(true)
  })

  it('uses the threshold from the settings', async () => {
    const { wrapper, board } = mountSession()
    useSettingsStore().setThreshold(85)
    board().vm.$emit('score', 0.9)
    await flushPromises()
    expect(wrapper.find('[role=status]').text()).toContain('practice-session-success')
  })

  it('throws confetti on success', async () => {
    const { wrapper, board } = mountSession()
    expect(wrapper.findComponent({ name: 'CelebrationBurst' }).exists()).toBe(false)
    board().vm.$emit('score', 0.97)
    await flushPromises()
    expect(wrapper.findComponent({ name: 'CelebrationBurst' }).exists()).toBe(true)
  })

  describe('success message', () => {
    afterEach(() => vi.useRealTimers())

    it('goes away after 5 seconds, leaving the next button', async () => {
      vi.useFakeTimers()
      const { wrapper, board } = mountSession()
      board().vm.$emit('score', 0.97)
      await flushPromises()
      vi.advanceTimersByTime(4900)
      await flushPromises()
      expect(wrapper.find('[data-test=success-toast]').exists()).toBe(true)
      vi.advanceTimersByTime(200)
      await flushPromises()
      expect(wrapper.find('[data-test=success-toast]').exists()).toBe(false)
      expect(wrapper.find('[data-test=next]').exists()).toBe(true)
    })

    it('goes away when touched', async () => {
      const { wrapper, board } = mountSession()
      board().vm.$emit('score', 0.97)
      await flushPromises()
      await wrapper.find('[data-test=success-toast]').trigger('click')
      expect(wrapper.find('[data-test=success-toast]').exists()).toBe(false)
    })

    it('comes back on the next success', async () => {
      const { wrapper, board } = mountSession()
      board().vm.$emit('score', 0.97)
      await flushPromises()
      await wrapper.find('[data-test=success-toast]').trigger('click')
      await wrapper.find('[data-test=next]').trigger('click')
      board().vm.$emit('score', 0.97)
      await flushPromises()
      expect(wrapper.find('[data-test=success-toast]').exists()).toBe(true)
    })
  })

  it('slides the result messages up like a toast, the failure on a full accent background', async () => {
    const { wrapper, board } = mountSession()
    board().vm.$emit('stroke')
    board().vm.$emit('score', 0.5)
    await flushPromises()
    expect(wrapper.find('[data-test=retry-toast]').classes()).toEqual(
      expect.arrayContaining(['bg-accent', 'text-white', 'animate-toast-in']),
    )
    board().vm.$emit('stroke')
    board().vm.$emit('score', 0.97)
    await flushPromises()
    expect(wrapper.find('[data-test=success-toast]').classes()).toContain('animate-toast-in')
  })

  it('undoes the last stroke from the undo button, enabled once there is a stroke', async () => {
    const { wrapper, board } = mountSession()
    const undo = () => wrapper.find('[data-test=undo]')
    expect(undo().attributes('disabled')).toBeDefined()
    board().vm.$emit('stroke')
    await flushPromises()
    await undo().trigger('click')
    expect(board().vm.undos).toBe(1)
  })

  it('disables undo and check once the last stroke is undone', async () => {
    const { wrapper, board } = mountSession()
    board().vm.$emit('stroke')
    board().vm.$emit('undone', 0)
    await flushPromises()
    expect(wrapper.find('[data-test=undo]').attributes('disabled')).toBeDefined()
    expect(wrapper.find('[data-test=check]').attributes('disabled')).toBeDefined()
  })

  it('after a failed check, undoing a stroke allows another check and keeps the first try', async () => {
    const { users, wrapper, board } = mountSession()
    board().vm.$emit('stroke')
    board().vm.$emit('stroke')
    board().vm.$emit('score', 0.9)
    board().vm.$emit('undone', 1)
    await flushPromises()
    expect(wrapper.find('[data-test=check]').attributes('disabled')).toBeUndefined()
    board().vm.$emit('score', 0.96)
    await flushPromises()
    expect(users.current).toMatchObject({ firstTry: 1, total: 1 })
  })

  it('clears the board only after a long press on the clear button', async () => {
    vi.useFakeTimers()
    try {
      const { wrapper, board } = mountSession()
      const clear = wrapper.find('[data-test=clear]')
      expect(clear.attributes('aria-label')).toBe('practice-session-clear-hold')
      await clear.trigger('pointerdown')
      await clear.trigger('pointerup')
      expect(board().vm.clears).toBe(0)
      await clear.trigger('pointerdown')
      vi.advanceTimersByTime(2000)
      expect(board().vm.clears).toBe(1)
    } finally {
      vi.useRealTimers()
    }
  })

  it('on success, removes the clear and undo buttons', async () => {
    const { wrapper, board } = mountSession()
    board().vm.$emit('stroke')
    board().vm.$emit('score', 0.97)
    await flushPromises()
    expect(wrapper.find('[data-test=clear]').exists()).toBe(false)
    expect(wrapper.find('[data-test=undo]').exists()).toBe(false)
  })

  it('offers fullscreen in the bottom-right corner of the board, also after a success', async () => {
    const { wrapper, board } = mountSession()
    const corner = () => wrapper.find('[data-test=fullscreen]')
    expect(corner().findComponent({ name: 'FullscreenButton' }).exists()).toBe(true)
    expect(corner().classes()).toEqual(expect.arrayContaining(['absolute', 'right-6', 'bottom-3']))
    board().vm.$emit('score', 0.97)
    await flushPromises()
    expect(corner().findComponent({ name: 'FullscreenButton' }).exists()).toBe(true)
  })

  it('lets the result messages cover the corner buttons', async () => {
    const { wrapper, board } = mountSession()
    const layer = (selector) => Number(wrapper.find(selector).classes().find((c) => c.startsWith('z-')).slice(2))
    board().vm.$emit('stroke')
    board().vm.$emit('score', 0.5)
    await flushPromises()
    expect(layer('[data-test=retry-toast]')).toBeGreaterThan(layer('[data-test=fullscreen]'))
    expect(layer('[data-test=retry-toast]')).toBeGreaterThan(layer('[data-test=clear]'))
    board().vm.$emit('score', 0.97)
    await flushPromises()
    expect(layer('[data-test=success-toast]')).toBeGreaterThan(layer('[data-test=fullscreen]'))
  })
})
