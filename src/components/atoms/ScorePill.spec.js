import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ScorePill from './ScorePill.vue'

describe('ScorePill', () => {
  it('shows first-try successes over total', () => {
    const wrapper = mount(ScorePill, { props: { firstTry: 12, total: 15 } })
    expect(wrapper.text()).toContain('12 / 15')
    expect(wrapper.attributes('aria-label')).toBe('score-pill-label(12,15)')
  })

  it('has a compact size for the top bar', () => {
    const wrapper = mount(ScorePill, { props: { firstTry: 12, total: 15, compact: true } })
    expect(wrapper.text()).toContain('12/15')
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['text-xs', 'px-2']))
  })
})
