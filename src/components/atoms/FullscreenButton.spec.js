import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { nextTick, ref } from 'vue'
import FullscreenButton from './FullscreenButton.vue'

const state = { isSupported: true, isFullscreen: ref(false), toggle: vi.fn() }
vi.mock('@/composables/useFullscreen.js', () => ({ useFullscreen: () => state }))

function renderButton({ isSupported = true, isFullscreen = false } = {}) {
  state.isSupported = isSupported
  state.isFullscreen.value = isFullscreen
  state.toggle.mockClear()
  return render(FullscreenButton)
}

describe('FullscreenButton', () => {
  it('is hidden when the browser cannot go fullscreen', () => {
    renderButton({ isSupported: false })
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('offers to enter fullscreen with the expand icon', () => {
    renderButton()
    const button = screen.getByRole('button', { name: 'fullscreen-button-enter' })
    expect(button.querySelector('.lucide-expand')).toBeInTheDocument()
  })

  it('offers to leave fullscreen with the minimize icon', () => {
    renderButton({ isFullscreen: true })
    const button = screen.getByRole('button', { name: 'fullscreen-button-exit' })
    expect(button.querySelector('.lucide-minimize-2')).toBeInTheDocument()
  })

  it('follows the real state when the browser leaves fullscreen', async () => {
    renderButton({ isFullscreen: true })
    state.isFullscreen.value = false
    await nextTick()
    expect(screen.getByRole('button')).toHaveAccessibleName('fullscreen-button-enter')
  })

  it('toggles fullscreen on click', async () => {
    renderButton()
    await userEvent.click(screen.getByRole('button'))
    expect(state.toggle).toHaveBeenCalledOnce()
  })
})
