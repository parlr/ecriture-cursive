import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { setupApp } from '@/components/organisms/testing.ts'
import AppFooter from './AppFooter.vue'

function renderFooter() {
  const { plugins, router } = setupApp()
  render(AppFooter, { props: { version: '1.2.3' }, global: { plugins } })
  return router
}

describe('AppFooter', () => {
  it('opens the changelog from the version', async () => {
    const router = renderFooter()
    const version = screen.getByRole('link', { name: 'app-footer-version(1.2.3)' })
    expect(version).toHaveAccessibleDescription('app-footer-changelog')
    await userEvent.click(version)
    await router.isReady()
    expect(router.currentRoute.value.name).toBe('changelog')
  })

  it('links only the name of the author to GitHub, in a new tab', () => {
    renderFooter()
    expect(screen.getByText('app-footer-author')).toBeInTheDocument()
    const author = screen.getByRole('link', { name: 'Édouard Lopez' })
    expect(author).toHaveAttribute('href', 'https://github.com/edouard-lopez')
    expect(author).toHaveAttribute('target', '_blank')
  })
})
