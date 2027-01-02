import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import BaseButton from './BaseButton.vue'

describe('BaseButton', () => {
  it('renders the translated label', () => {
    render(BaseButton, { props: { labelKey: 'save' } })
    expect(screen.getByRole('button', { name: 'save' })).toBeInTheDocument()
  })

  it('emits click', async () => {
    const { emitted } = render(BaseButton, { props: { labelKey: 'save' } })
    await userEvent.click(screen.getByRole('button'))
    expect(emitted('click')).toHaveLength(1)
  })

  it('is a submit button when asked', () => {
    render(BaseButton, { props: { labelKey: 'save', type: 'submit' } })
    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit')
  })

  it('has a danger variant for deletions', () => {
    render(BaseButton, { props: { labelKey: 'delete', variant: 'danger' } })
    expect(screen.getByRole('button')).toHaveClass('bg-danger')
  })

  it('has a success variant', () => {
    render(BaseButton, { props: { labelKey: 'next', variant: 'success' } })
    expect(screen.getByRole('button')).toHaveClass('bg-ok')
  })

  it('is raised in every variant and sinks in when pressed', () => {
    for (const [variant, shadow] of [['primary', 'shadow-raised-primary'], ['secondary', 'shadow-raised-soft'], ['success', 'shadow-raised-ok'], ['danger', 'shadow-raised-danger']] as const) {
      const { unmount } = render(BaseButton, { props: { labelKey: variant, variant } })
      expect(screen.getByRole('button', { name: variant })).toHaveClass(shadow, 'active:translate-y-1', 'active:shadow-none')
      unmount()
    }
  })
})
