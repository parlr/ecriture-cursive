import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import HoldButton from './HoldButton.vue'

const mountHold = () => mount(HoldButton, { props: { labelKey: 'clear-hold', icon: 'broom' } })
const water = (wrapper) => wrapper.find('[data-test=water]')

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('HoldButton', () => {
  it('names the button with the translated label and draws its icon', () => {
    const wrapper = mountHold()
    expect(wrapper.attributes('aria-label')).toBe('clear-hold')
    expect(wrapper.find('svg').classes()).toContain('lucide-broom-sparkles')
  })

  it('fills with water while pressed, and emits hold after 2 s', async () => {
    const wrapper = mountHold()
    await wrapper.trigger('pointerdown')
    expect(water(wrapper).attributes('style')).toContain('height: 100%')
    vi.advanceTimersByTime(1999)
    expect(wrapper.emitted('hold')).toBeUndefined()
    vi.advanceTimersByTime(1)
    expect(wrapper.emitted('hold')).toHaveLength(1)
  })

  it('drains and does nothing when released too early', async () => {
    const wrapper = mountHold()
    await wrapper.trigger('pointerdown')
    vi.advanceTimersByTime(1000)
    await wrapper.trigger('pointerup')
    expect(water(wrapper).attributes('style')).toContain('height: 0%')
    vi.advanceTimersByTime(2000)
    expect(wrapper.emitted('hold')).toBeUndefined()
  })

  it('also drains when the finger slides off the button', async () => {
    const wrapper = mountHold()
    await wrapper.trigger('pointerdown')
    await wrapper.trigger('pointerleave')
    vi.advanceTimersByTime(2000)
    expect(wrapper.emitted('hold')).toBeUndefined()
  })

  it('works with the keyboard, held down like a finger', async () => {
    const wrapper = mountHold()
    await wrapper.trigger('keydown', { key: 'Enter' })
    await wrapper.trigger('keydown', { key: 'Enter', repeat: true })
    vi.advanceTimersByTime(2000)
    expect(wrapper.emitted('hold')).toHaveLength(1)
  })
})
