import { fireEvent, render, screen, within } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { flushPromises } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent } from 'vue'
import { FONT_FILES, type FontUrls } from '@/domain/fonts.ts'
import { useSettingsStore } from '@/stores/settings.ts'
import { useUsersStore } from '@/stores/users.ts'
import { setupApp } from './testing.ts'
import PracticeSession from './PracticeSession.vue'

// jsdom has no Fullscreen API: pretend the browser has one, so the button shows.
vi.mock('@/composables/useFullscreen.ts', async () => {
  const { ref } = await import('vue')
  return { useFullscreen: () => ({ isSupported: true, isFullscreen: ref(false), toggle: () => {} }) }
})

// A stand-in for the drawing board: the test plays the child's drawing through `board`.
interface Board {
  fonts: FontUrls
  checks: number
  clears: number
  undos: number
  $emit(event: string, ...args: unknown[]): void
}
let board: Board
const TracingBoardStub = defineComponent({
  name: 'TracingBoard',
  props: ['character', 'fonts', 'ink'],
  emits: ['score', 'cleared', 'stroke', 'undone'],
  template: '<div data-test="board">{{ character }}</div>',
  data: () => ({ checks: 0, clears: 0, undos: 0 }),
  created() {
    board = this as unknown as Board
  },
  methods: {
    clear() {
      this.clears++
    },
    check() {
      this.checks++
    },
    undo() {
      this.undos++
    },
  },
})

/** The board reports something, then the session re-renders. */
async function boardSays(event: string, ...args: unknown[]) {
  board.$emit(event, ...args)
  await flushPromises()
}

function renderSession(characters = 'ab') {
  const { plugins } = setupApp()
  useSettingsStore().setCharacters(characters)
  const users = useUsersStore()
  users.addUser('Ulysse')
  render(PracticeSession, { global: { plugins, stubs: { TracingBoard: TracingBoardStub } } })
  return { users }
}

const button = (name: string) => screen.getByRole('button', { name: `practice-session-${name}` })
const queryButton = (name: string) => screen.queryByRole('button', { name: `practice-session-${name}` })
const message = () => screen.getByRole('status')
const successToast = () => screen.queryByTestId('success-toast')
const layer = (element: HTMLElement) => Number([...element.classList].find((c) => c.startsWith('z-'))?.slice(2))

describe('PracticeSession', () => {
  it('starts with the first character', () => {
    renderSession()
    expect(screen.getByTestId('board')).toHaveTextContent('a')
  })

  it('gives the board the fonts of the current character, such as Noto Serif for a hanzi', () => {
    renderSession('水a')
    expect(board.fonts.display).toBe(FONT_FILES.han)
  })

  it('celebrates a first-try success and scores it', async () => {
    const { users } = renderSession()
    await boardSays('score', 0.96)
    expect(message()).toHaveTextContent('96 %')
    expect(users.current).toMatchObject({ firstTry: 1, total: 1 })
  })

  it('moves to the next character after a success', async () => {
    renderSession()
    await boardSays('score', 0.96)
    await userEvent.click(button('next'))
    expect(screen.getByTestId('board')).toHaveTextContent('b')
  })

  it('counts a success after clearing as not first try', async () => {
    const { users } = renderSession()
    board.$emit('cleared')
    await boardSays('score', 0.96)
    expect(users.current).toMatchObject({ firstTry: 0, total: 1 })
  })

  it('skips a character without counting it when nothing was drawn', async () => {
    const { users } = renderSession()
    await userEvent.click(button('skip'))
    expect(screen.getByTestId('board')).toHaveTextContent('b')
    expect(users.current).toMatchObject({ firstTry: 0, total: 0 })
  })

  it('counts a skipped character once something was drawn', async () => {
    const { users } = renderSession()
    await boardSays('stroke')
    await userEvent.click(button('skip'))
    expect(screen.getByTestId('board')).toHaveTextContent('b')
    expect(users.current).toMatchObject({ firstTry: 0, total: 1 })
  })

  it('asks to write the character, named in uppercase', () => {
    renderSession()
    const heading = screen.getByRole('heading', { name: /practice-session-prompt/ })
    expect(within(heading).getByRole('button')).toHaveTextContent('A')
  })

  it('switches to the character picked in the list', async () => {
    renderSession()
    await userEvent.click(screen.getByRole('button', { name: 'practice-prompt-change(A)' }))
    const dialog = screen.getByRole('dialog', { name: 'character-dialog-title' })
    await userEvent.click(within(dialog).getByRole('button', { name: 'b' }))
    expect(screen.getByTestId('board')).toHaveTextContent('b')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('no longer shows the position or the attempt', () => {
    renderSession()
    expect(screen.queryByText(/practice-session-position/)).not.toBeInTheDocument()
    expect(screen.queryByText(/practice-session-attempt/)).not.toBeInTheDocument()
  })

  it('checks the drawing only when asked, once there is a stroke', async () => {
    renderSession()
    expect(button('check')).toBeDisabled()
    await boardSays('stroke')
    await userEvent.click(button('check'))
    expect(board.checks).toBe(1)
  })

  it('under the 95 % default threshold, asks to clear and try again and disables check', async () => {
    renderSession()
    board.$emit('stroke')
    await boardSays('score', 0.9)
    expect(message()).toHaveTextContent('practice-session-try-again')
    expect(button('check')).toBeDisabled()
    await boardSays('stroke')
    expect(button('check')).toBeEnabled()
  })

  it('on success, replaces skip and check with a wide next button', async () => {
    renderSession()
    await boardSays('score', 0.97)
    expect(queryButton('skip')).not.toBeInTheDocument()
    expect(button('next')).toBeInTheDocument()
  })

  it('uses the threshold from the settings', async () => {
    renderSession()
    useSettingsStore().setThreshold(85)
    await boardSays('score', 0.9)
    expect(message()).toHaveTextContent('practice-session-success')
  })

  it('throws confetti on success', async () => {
    renderSession()
    expect(screen.queryByTestId('confetti')).not.toBeInTheDocument()
    await boardSays('score', 0.97)
    expect(screen.getAllByTestId('confetti').length).toBeGreaterThan(0)
  })

  describe('success message', () => {
    afterEach(() => vi.useRealTimers())

    it('goes away after 4 seconds, leaving the next button', async () => {
      vi.useFakeTimers()
      renderSession()
      await boardSays('score', 0.97)
      vi.advanceTimersByTime(3900)
      await flushPromises()
      expect(successToast()).toBeInTheDocument()
      vi.advanceTimersByTime(200)
      await flushPromises()
      expect(successToast()).not.toBeInTheDocument()
      expect(button('next')).toBeInTheDocument()
    })

    it('takes the star away with it', async () => {
      vi.useFakeTimers()
      renderSession()
      await boardSays('score', 0.97)
      expect(screen.getByText('⭐')).toBeInTheDocument()
      vi.advanceTimersByTime(4000)
      await flushPromises()
      expect(screen.queryByText('⭐')).not.toBeInTheDocument()
    })

    it('takes the star away when touched', async () => {
      renderSession()
      await boardSays('score', 0.97)
      await userEvent.click(message())
      expect(screen.queryByText('⭐')).not.toBeInTheDocument()
    })

    it('goes away when touched', async () => {
      renderSession()
      await boardSays('score', 0.97)
      await userEvent.click(message())
      expect(successToast()).not.toBeInTheDocument()
    })

    it('comes back on the next success', async () => {
      renderSession()
      await boardSays('score', 0.97)
      await userEvent.click(message())
      await userEvent.click(button('next'))
      await boardSays('score', 0.97)
      expect(successToast()).toBeInTheDocument()
    })
  })

  describe('retry message', () => {
    it('goes away when touched, showing the clear button again', async () => {
      renderSession()
      board.$emit('stroke')
      await boardSays('score', 0.5)
      await userEvent.click(message())
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
      expect(button('clear-hold')).toBeInTheDocument()
    })

    it('comes back on the next failed check', async () => {
      renderSession()
      board.$emit('stroke')
      await boardSays('score', 0.5)
      await userEvent.click(message())
      await boardSays('stroke')
      await boardSays('score', 0.5)
      expect(message()).toHaveTextContent('practice-session-try-again')
    })
  })

  it('slides the result messages up like a toast, the failure on a full accent background', async () => {
    renderSession()
    board.$emit('stroke')
    await boardSays('score', 0.5)
    expect(message()).toHaveClass('bg-accent', 'text-white', 'animate-toast-in')
    board.$emit('stroke')
    await boardSays('score', 0.97)
    expect(message()).toHaveClass('animate-toast-in')
  })

  it('undoes the last stroke from the undo button, enabled once there is a stroke', async () => {
    renderSession()
    expect(button('undo')).toBeDisabled()
    await boardSays('stroke')
    await userEvent.click(button('undo'))
    expect(board.undos).toBe(1)
  })

  it('disables undo and check once the last stroke is undone', async () => {
    renderSession()
    board.$emit('stroke')
    await boardSays('undone', 0)
    expect(button('undo')).toBeDisabled()
    expect(button('check')).toBeDisabled()
  })

  it('after a failed check, undoing a stroke allows another check and keeps the first try', async () => {
    const { users } = renderSession()
    board.$emit('stroke')
    board.$emit('stroke')
    board.$emit('score', 0.9)
    await boardSays('undone', 1)
    expect(button('check')).toBeEnabled()
    await boardSays('score', 0.96)
    expect(users.current).toMatchObject({ firstTry: 1, total: 1 })
  })

  it('clears the board only after a long press on the clear button', async () => {
    vi.useFakeTimers()
    try {
      renderSession()
      const clear = button('clear-hold')
      await fireEvent.pointerDown(clear)
      await fireEvent.pointerUp(clear)
      expect(board.clears).toBe(0)
      await fireEvent.pointerDown(clear)
      vi.advanceTimersByTime(400)
      expect(board.clears).toBe(1)
    } finally {
      vi.useRealTimers()
    }
  })

  it('on success, removes the clear and undo buttons', async () => {
    renderSession()
    board.$emit('stroke')
    await boardSays('score', 0.97)
    expect(queryButton('clear-hold')).not.toBeInTheDocument()
    expect(queryButton('undo')).not.toBeInTheDocument()
  })

  it('offers fullscreen in the bottom-right corner of the board, also after a success', async () => {
    renderSession()
    const corner = () => screen.getByTestId('fullscreen')
    const fullscreen = () => within(corner()).getByRole('button', { name: 'fullscreen-button-enter' })
    expect(fullscreen()).toBeInTheDocument()
    expect(corner()).toHaveClass('absolute', 'right-6', 'bottom-3')
    await boardSays('score', 0.97)
    expect(fullscreen()).toBeInTheDocument()
  })

  it('lets the result messages cover the corner buttons', async () => {
    renderSession()
    board.$emit('stroke')
    await boardSays('score', 0.5)
    expect(layer(message())).toBeGreaterThan(layer(screen.getByTestId('fullscreen')))
    expect(layer(message())).toBeGreaterThan(layer(button('clear-hold')))
    await boardSays('score', 0.97)
    expect(layer(message())).toBeGreaterThan(layer(screen.getByTestId('fullscreen')))
  })
})
