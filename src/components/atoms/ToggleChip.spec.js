import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ToggleChip from './ToggleChip.vue'

describe('ToggleChip', () => {
  it('emits the opposite state', async () => {
    const wrapper = mount(ToggleChip, { props: { labelKey: 'digits', pressed: true } })
    expect(wrapper.attributes('aria-pressed')).toBe('true')
    await wrapper.trigger('click')
    expect(wrapper.emitted('toggle')).toEqual([[false]])
  })
})
