import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import BaseInput from './BaseInput.vue'

describe('BaseInput', () => {
  it('labels the field with the translated text', () => {
    render(BaseInput, { props: { labelKey: 'name', modelValue: '' } })
    expect(screen.getByRole('textbox', { name: 'name' })).toBeInTheDocument()
  })

  it('emits the typed value', async () => {
    const { emitted } = render(BaseInput, { props: { labelKey: 'name', modelValue: '' } })
    await userEvent.type(screen.getByRole('textbox'), 'Ulysse')
    expect(emitted('update:modelValue').at(-1)).toEqual(['Ulysse'])
  })
})
