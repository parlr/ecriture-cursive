import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import CelebrationBurst from './CelebrationBurst.vue'

describe('CelebrationBurst', () => {
  it('is decoration only, hidden from screen readers', () => {
    const wrapper = mount(CelebrationBurst)
    expect(wrapper.attributes('aria-hidden')).toBe('true')
  })

  it('throws confetti and a hopping star', () => {
    const wrapper = mount(CelebrationBurst)
    expect(wrapper.findAll('[data-test=confetti]').length).toBeGreaterThanOrEqual(10)
    expect(wrapper.find('[data-test=star]').exists()).toBe(true)
  })
})
