import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import IconButton from './IconButton.vue'

describe('IconButton', () => {
  it('names the button with the translated label', () => {
    const wrapper = mount(IconButton, { props: { labelKey: 'settings', icon: 'gear' } })
    expect(wrapper.attributes('aria-label')).toBe('settings')
  })

  it('emits click', async () => {
    const wrapper = mount(IconButton, { props: { labelKey: 'settings', icon: 'gear' } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  it('draws a Lucide icon', () => {
    const wrapper = mount(IconButton, { props: { labelKey: 'settings', icon: 'gear' } })
    expect(wrapper.find('svg').classes()).toContain('lucide-settings')
  })

  it('can write its label under the icon', () => {
    const wrapper = mount(IconButton, { props: { labelKey: 'clear', icon: 'broom', showLabel: true } })
    expect(wrapper.text()).toBe('clear')
    expect(wrapper.attributes('aria-label')).toBeUndefined()
  })
})
