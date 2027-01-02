import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import ColorSwatches from './ColorSwatches.vue'

const colors = ['#3b2fc9', '#be185d', '#2e7d32']

describe('ColorSwatches', () => {
  it('offers each color as a radio, the chosen one checked', () => {
    render(ColorSwatches, { props: { colors, modelValue: '#be185d' } })
    expect(screen.getByRole('radiogroup', { name: 'color-swatches-label' })).toBeInTheDocument()
    expect(screen.getAllByRole('radio').map((r) => r.getAttribute('aria-checked'))).toEqual(['false', 'true', 'false'])
    expect(screen.getByRole('radio', { checked: true })).toHaveAccessibleName('#be185d')
  })

  it('emits the picked color', async () => {
    const { emitted } = render(ColorSwatches, { props: { colors, modelValue: '#3b2fc9' } })
    await userEvent.click(screen.getByRole('radio', { name: '#be185d' }))
    expect(emitted('update:modelValue')).toEqual([['#be185d']])
  })

  it('is one tab stop: only the chosen color is focusable', async () => {
    render(ColorSwatches, { props: { colors, modelValue: '#be185d' } })
    await userEvent.tab()
    expect(screen.getByRole('radio', { name: '#be185d' })).toHaveFocus()
    await userEvent.tab()
    expect(document.body).toHaveFocus()
  })

  it('moves the choice with the arrow keys, wrapping around', async () => {
    const { emitted } = render(ColorSwatches, { props: { colors, modelValue: '#3b2fc9' } })
    await userEvent.tab()
    await userEvent.keyboard('{ArrowRight}')
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}')
    expect(emitted('update:modelValue')).toEqual([['#be185d'], ['#3b2fc9'], ['#2e7d32']])
  })
})
