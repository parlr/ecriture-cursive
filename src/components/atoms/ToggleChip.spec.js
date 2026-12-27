import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import ToggleChip from './ToggleChip.vue'

describe('ToggleChip', () => {
  it('emits the opposite state', async () => {
    const { emitted } = render(ToggleChip, { props: { labelKey: 'digits', pressed: true } })
    const chip = screen.getByRole('button', { name: 'digits', pressed: true })
    await userEvent.click(chip)
    expect(emitted('toggle')).toEqual([[false]])
  })

  it('can show an icon before its label', () => {
    const { container } = render(ToggleChip, { props: { labelKey: 'web', pressed: false, icon: 'web' } })
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByRole('button', { name: 'web' })).toBeInTheDocument()
  })

  it('comes in a lighter secondary tone that toggles the same way', async () => {
    const { emitted } = render(ToggleChip, { props: { labelKey: 'kana', pressed: false, tone: 'secondary' } })
    const chip = screen.getByRole('button', { name: 'kana', pressed: false })
    expect(chip).toHaveClass('border-line')
    await userEvent.click(chip)
    expect(emitted('toggle')).toEqual([[true]])
  })
})
