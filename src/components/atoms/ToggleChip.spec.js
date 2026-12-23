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
})
