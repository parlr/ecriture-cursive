import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import BaseButton from './BaseButton.vue'

describe('BaseButton', () => {
  it('renders the translated label', () => {
    expect(mount(BaseButton, { props: { labelKey: 'save' } }).text()).toBe('save')
  })

  it('emits click', async () => {
    const wrapper = mount(BaseButton, { props: { labelKey: 'save' } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  it('is a submit button when asked', () => {
    const wrapper = mount(BaseButton, { props: { labelKey: 'save', type: 'submit' } })
    expect(wrapper.attributes('type')).toBe('submit')
  })

  it('has a danger variant for deletions', () => {
    expect(mount(BaseButton, { props: { labelKey: 'delete', variant: 'danger' } }).classes()).toContain('bg-danger')
  })

  it('has a success variant', () => {
    expect(mount(BaseButton, { props: { labelKey: 'next', variant: 'success' } }).classes()).toContain('bg-ok')
  })
})
