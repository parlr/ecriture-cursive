import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { setupApp } from '@/components/organisms/testing.ts'
import LinkButton from './LinkButton.vue'

describe('LinkButton', () => {
  it('opens a web page in a new tab', () => {
    render(LinkButton, { props: { labelKey: 'give', icon: 'heart', to: 'https://example.org/give' } })
    const link = screen.getByRole('link', { name: 'give' })
    expect(link).toHaveAttribute('href', 'https://example.org/give')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener')
  })

  it('opens a screen of the app in the same tab', async () => {
    const { plugins, router } = setupApp()
    render(LinkButton, { props: { labelKey: 'news', icon: 'heart', to: { name: 'changelog' } }, global: { plugins } })
    const link = screen.getByRole('link', { name: 'news' })
    expect(link).not.toHaveAttribute('target')
    await userEvent.click(link)
    await router.isReady()
    expect(router.currentRoute.value.name).toBe('changelog')
  })

  it('reads the hint after the label', () => {
    render(LinkButton, { props: { labelKey: 'give', hintKey: 'by-card', icon: 'heart', to: 'https://example.org' } })
    expect(screen.getByRole('link', { name: 'give by-card' })).toBeInTheDocument()
  })

  it('is raised like a button and sinks in when pressed', () => {
    render(LinkButton, { props: { labelKey: 'give', icon: 'heart', variant: 'secondary', to: 'https://example.org' } })
    expect(screen.getByRole('link')).toHaveClass('shadow-raised-soft', 'active:translate-y-1', 'active:shadow-none')
  })
})
