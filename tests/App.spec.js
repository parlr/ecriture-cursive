import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import App from '../src/App.vue'

describe('App', () => {
  it('shows the application title', () => {
    const wrapper = mount(App)

    expect(wrapper.find('h1').text()).toBe('Écriture cursive')
  })
})
