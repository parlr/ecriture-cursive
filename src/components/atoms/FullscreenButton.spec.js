import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import FullscreenButton from './FullscreenButton.vue'

const state = { isSupported: true, isFullscreen: ref(false), toggle: vi.fn() }
vi.mock('@/composables/useFullscreen.js', () => ({ useFullscreen: () => state }))

function mountButton({ isSupported = true, isFullscreen = false } = {}) {
  state.isSupported = isSupported
  state.isFullscreen.value = isFullscreen
  state.toggle.mockClear()
  return mount(FullscreenButton)
}

describe('FullscreenButton', () => {
  it('is hidden when the browser cannot go fullscreen', () => {
    expect(mountButton({ isSupported: false }).find('button').exists()).toBe(false)
  })

  it('offers to enter fullscreen with the expand icon', () => {
    const button = mountButton().find('button')
    expect(button.attributes('aria-label')).toBe('fullscreen-button-enter')
    expect(button.find('.lucide-expand').exists()).toBe(true)
  })

  it('offers to leave fullscreen with the minimize icon', () => {
    const button = mountButton({ isFullscreen: true }).find('button')
    expect(button.attributes('aria-label')).toBe('fullscreen-button-exit')
    expect(button.find('.lucide-minimize-2').exists()).toBe(true)
  })

  it('follows the real state when the browser leaves fullscreen', async () => {
    const wrapper = mountButton({ isFullscreen: true })
    state.isFullscreen.value = false
    await wrapper.vm.$nextTick()
    expect(wrapper.find('button').attributes('aria-label')).toBe('fullscreen-button-enter')
  })

  it('toggles fullscreen on click', async () => {
    await mountButton().find('button').trigger('click')
    expect(state.toggle).toHaveBeenCalledOnce()
  })
})
