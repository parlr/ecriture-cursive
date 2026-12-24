import { fireEvent, render, screen } from '@testing-library/vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import HoldButton from './HoldButton.vue'

const renderHold = () => render(HoldButton, { props: { labelKey: 'clear-hold', icon: 'broom' } })
const button = () => screen.getByRole('button', { name: 'clear-hold' })
const sparkles = () => screen.queryAllByTestId('sparkle')

// Fake timers measure the hold; fireEvent needs no timer to dispatch, unlike user-event.
beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('HoldButton', () => {
  it('names the button with the translated label and draws its icon', () => {
    renderHold()
    expect(button().querySelector('svg')).toHaveClass('lucide-broom-sparkles')
  })

  it('sparkles while pressed, and emits hold after 400 ms', async () => {
    const { emitted } = renderHold()
    expect(sparkles()).toHaveLength(0)
    await fireEvent.pointerDown(button())
    expect(sparkles().length).toBeGreaterThan(0)
    vi.advanceTimersByTime(399)
    expect(emitted('hold')).toBeUndefined()
    vi.advanceTimersByTime(1)
    expect(emitted('hold')).toHaveLength(1)
  })

  it('stops sparkling and does nothing when released too early', async () => {
    const { emitted } = renderHold()
    await fireEvent.pointerDown(button())
    vi.advanceTimersByTime(200)
    await fireEvent.pointerUp(button())
    expect(sparkles()).toHaveLength(0)
    vi.advanceTimersByTime(2000)
    expect(emitted('hold')).toBeUndefined()
  })

  it('lets the last sparkles fly after the hold, even once the finger is gone', async () => {
    renderHold()
    await fireEvent.pointerDown(button())
    vi.advanceTimersByTime(400)
    await fireEvent.pointerUp(button())
    expect(sparkles().length).toBeGreaterThan(0)
    vi.advanceTimersByTime(1000)
    await nextTick()
    expect(sparkles()).toHaveLength(0)
  })

  it('can be held again while the last sparkles fly', async () => {
    const { emitted } = renderHold()
    await fireEvent.pointerDown(button())
    vi.advanceTimersByTime(400)
    await fireEvent.pointerUp(button())
    const [previous] = sparkles()
    await fireEvent.pointerDown(button())
    expect(previous).not.toBeInTheDocument()
    vi.advanceTimersByTime(400)
    expect(emitted('hold')).toHaveLength(2)
  })

  it('also stops when the finger slides off the button', async () => {
    const { emitted } = renderHold()
    await fireEvent.pointerDown(button())
    await fireEvent.pointerLeave(button())
    vi.advanceTimersByTime(2000)
    expect(emitted('hold')).toBeUndefined()
  })

  it('works with the keyboard, held down like a finger', async () => {
    const { emitted } = renderHold()
    await fireEvent.keyDown(button(), { key: 'Enter' })
    await fireEvent.keyDown(button(), { key: 'Enter', repeat: true })
    vi.advanceTimersByTime(2000)
    expect(emitted('hold')).toHaveLength(1)
  })
})
