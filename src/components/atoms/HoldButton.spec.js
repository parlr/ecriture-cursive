import { fireEvent, render, screen } from '@testing-library/vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import HoldButton from './HoldButton.vue'

const renderHold = () => render(HoldButton, { props: { labelKey: 'clear-hold', icon: 'broom' } })
const button = () => screen.getByRole('button', { name: 'clear-hold' })
const water = () => screen.getByTestId('water')

// Fake timers measure the 2 s hold; fireEvent needs no timer to dispatch, unlike user-event.
beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('HoldButton', () => {
  it('names the button with the translated label and draws its icon', () => {
    renderHold()
    expect(button().querySelector('svg')).toHaveClass('lucide-broom-sparkles')
  })

  it('fills with water while pressed, and emits hold after 2 s', async () => {
    const { emitted } = renderHold()
    await fireEvent.pointerDown(button())
    expect(water()).toHaveStyle({ height: '100%' })
    vi.advanceTimersByTime(1999)
    expect(emitted('hold')).toBeUndefined()
    vi.advanceTimersByTime(1)
    expect(emitted('hold')).toHaveLength(1)
  })

  it('drains and does nothing when released too early', async () => {
    const { emitted } = renderHold()
    await fireEvent.pointerDown(button())
    vi.advanceTimersByTime(1000)
    await fireEvent.pointerUp(button())
    expect(water()).toHaveStyle({ height: '0%' })
    vi.advanceTimersByTime(2000)
    expect(emitted('hold')).toBeUndefined()
  })

  it('also drains when the finger slides off the button', async () => {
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
