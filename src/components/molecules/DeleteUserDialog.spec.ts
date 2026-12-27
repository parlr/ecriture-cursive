import { fireEvent, render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import DeleteUserDialog from './DeleteUserDialog.vue'

const renderDialog = () => render(DeleteUserDialog, { props: { name: 'Léa' } })
const field = () => screen.getByRole<HTMLInputElement>('textbox', { name: 'delete-user-dialog-label' })
const confirm = () => screen.getByRole('button', { name: 'delete-user-dialog-confirm' })

async function typeName(name: string) {
  await userEvent.clear(field())
  await userEvent.type(field(), name)
}

describe('DeleteUserDialog', () => {
  it('asks to type the name to confirm', () => {
    renderDialog()
    expect(screen.getByRole('alertdialog', { name: 'delete-user-dialog-title(Léa)' })).toBeInTheDocument()
    expect(confirm()).toBeDisabled()
  })

  it('confirms only once the exact name is typed', async () => {
    const { emitted } = renderDialog()
    await typeName('Lea')
    expect(confirm()).toBeDisabled()
    await typeName(' Léa ')
    expect(confirm()).toBeEnabled()
    await userEvent.click(confirm())
    expect(emitted('confirm')).toHaveLength(1)
  })

  it('does not confirm a wrong name on submit', async () => {
    const { emitted } = renderDialog()
    await typeName('Noé')
    // The disabled confirm button blocks Enter: submit the form itself to test the dialog's own guard.
    await fireEvent.submit(field().form!)
    expect(emitted('confirm')).toBeUndefined()
  })

  it('cancels', async () => {
    const { emitted } = renderDialog()
    await userEvent.click(screen.getByRole('button', { name: 'delete-user-dialog-cancel' }))
    expect(emitted('cancel')).toHaveLength(1)
  })
})
