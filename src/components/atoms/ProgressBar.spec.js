import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ProgressBar from './ProgressBar.vue'

describe('ProgressBar', () => {
  it('fills to the given share', () => {
    const wrapper = mount(ProgressBar, { props: { value: 0.25, labelKey: 'progress' } })
    expect(wrapper.attributes('aria-valuenow')).toBe('25')
    expect(wrapper.find('span').attributes('style')).toContain('width: 25%')
  })
})
