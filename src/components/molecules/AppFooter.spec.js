import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { setupApp } from '@/components/organisms/testing.js'
import AppFooter from './AppFooter.vue'

function renderFooter() {
  const { plugins, router } = setupApp()
  render(AppFooter, { props: { version: '1.2.3' }, global: { plugins } })
  return router
}

describe('AppFooter', () => {
  it('opens the changelog from the version', async () => {
    const router = renderFooter()
    await userEvent.click(screen.getByRole('link', { name: 'app-footer-version(1.2.3)' }))
    await router.isReady()
    expect(router.currentRoute.value.name).toBe('changelog')
  })

  it('links to the author on GitHub, in a new tab', () => {
    renderFooter()
    const author = screen.getByRole('link', { name: 'app-footer-author' })
    expect(author).toHaveAttribute('href', 'https://github.com/edouard-lopez')
    expect(author).toHaveAttribute('target', '_blank')
  })
})
