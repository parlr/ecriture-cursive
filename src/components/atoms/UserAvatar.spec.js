import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import UserAvatar from './UserAvatar.vue'

describe('UserAvatar', () => {
  it('shows the initial of the name', () => {
    expect(mount(UserAvatar, { props: { name: 'élise' } }).text()).toBe('É')
  })

  it('uses the light tone on dark backgrounds', () => {
    const wrapper = mount(UserAvatar, { props: { name: 'Ulysse', tone: 'light' } })
    expect(wrapper.classes()).toContain('bg-white')
    expect(wrapper.classes()).not.toContain('bg-primary')
  })
})
