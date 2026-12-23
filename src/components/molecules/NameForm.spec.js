import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import NameForm from './NameForm.vue'

const field = () => screen.getByRole('textbox', { name: 'name-form-label' })
const submit = () => userEvent.click(screen.getByRole('button', { name: 'go' }))

describe('NameForm', () => {
  it('submits the typed name', async () => {
    const { emitted } = render(NameForm, { props: { submitKey: 'go' } })
    await userEvent.type(field(), 'Ulysse')
    await submit()
    expect(emitted('submit')).toEqual([['Ulysse']])
  })

  it('submits with the Enter key', async () => {
    const { emitted } = render(NameForm, { props: { submitKey: 'go' } })
    await userEvent.type(field(), 'Ulysse{Enter}')
    expect(emitted('submit')).toEqual([['Ulysse']])
  })

  it('does not submit a blank name', async () => {
    const { emitted } = render(NameForm, { props: { submitKey: 'go' } })
    await userEvent.type(field(), '  ')
    await submit()
    expect(emitted('submit')).toBeUndefined()
  })

  it('clears the field after submit when asked', async () => {
    render(NameForm, { props: { submitKey: 'go', clearOnSubmit: true } })
    await userEvent.type(field(), 'Léa')
    await submit()
    expect(field()).toHaveValue('')
  })
})
