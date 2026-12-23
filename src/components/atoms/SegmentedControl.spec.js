import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import SegmentedControl from './SegmentedControl.vue'

const options = [
  { value: 'alphabetical', labelKey: 'alpha' },
  { value: 'random', labelKey: 'random' },
]

describe('SegmentedControl', () => {
  it('marks the selected option', () => {
    render(SegmentedControl, { props: { options, modelValue: 'random' } })
    expect(screen.getByRole('button', { name: 'alpha' })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('button', { name: 'random' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('emits the chosen value', async () => {
    const { emitted } = render(SegmentedControl, { props: { options, modelValue: 'random' } })
    await userEvent.click(screen.getByRole('button', { name: 'alpha' }))
    expect(emitted('update:modelValue')).toEqual([['alphabetical']])
  })
})
