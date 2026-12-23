import { fireEvent, render, screen } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import BaseRange from './BaseRange.vue'

const props = { labelKey: 'threshold', min: 80, max: 99, modelValue: 95 }

describe('BaseRange', () => {
  it('labels the slider and shows its value in percent', () => {
    render(BaseRange, { props })
    const slider = screen.getByRole('slider', { name: 'threshold' })
    expect(slider).toHaveAttribute('min', '80')
    expect(slider).toHaveAttribute('max', '99')
    expect(screen.getByRole('status')).toHaveTextContent('95 %')
  })

  it('emits the chosen value as a number', async () => {
    const { emitted } = render(BaseRange, { props })
    await fireEvent.update(screen.getByRole('slider'), '87')
    expect(emitted('update:modelValue')).toEqual([[87]])
  })
})
