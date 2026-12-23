import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import IconButton from './IconButton.vue'

describe('IconButton', () => {
  it('names the button with the translated label', () => {
    render(IconButton, { props: { labelKey: 'settings', icon: 'gear' } })
    expect(screen.getByRole('button', { name: 'settings' })).toBeInTheDocument()
  })

  it('emits click', async () => {
    const { emitted } = render(IconButton, { props: { labelKey: 'settings', icon: 'gear' } })
    await userEvent.click(screen.getByRole('button'))
    expect(emitted('click')).toHaveLength(1)
  })

  it('draws a Lucide icon', () => {
    render(IconButton, { props: { labelKey: 'settings', icon: 'gear' } })
    expect(screen.getByRole('button').querySelector('svg')).toHaveClass('lucide-settings')
  })

  it('can write its label under the icon', () => {
    render(IconButton, { props: { labelKey: 'clear', icon: 'broom', showLabel: true } })
    const button = screen.getByRole('button', { name: 'clear' })
    expect(button).toHaveTextContent(/^clear$/)
    expect(button).not.toHaveAttribute('aria-label')
  })
})
