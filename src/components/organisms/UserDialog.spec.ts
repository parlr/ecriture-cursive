import { render, screen, waitFor, within } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { useSettingsStore } from '@/stores/settings.ts'
import { useUsersStore } from '@/stores/users.ts'
import { setupApp } from './testing.ts'
import UserDialog from './UserDialog.vue'

function renderDialog() {
  const { plugins, router } = setupApp()
  const users = useUsersStore()
  users.addUser('Ulysse')
  users.addUser('Léa')
  const { emitted } = render(UserDialog, { global: { plugins } })
  return { users, router, emitted }
}
const dialog = () => screen.getByRole('dialog', { name: 'user-dialog-title' })
const confirmDialog = () => screen.queryByRole('alertdialog')

describe('UserDialog', () => {
  it('lists every user', () => {
    renderDialog()
    expect(within(dialog()).getAllByRole('listitem')).toHaveLength(2)
  })

  it('switches to another user and closes', async () => {
    const { users, emitted } = renderDialog()
    await userEvent.click(screen.getByRole('button', { name: /Ulysse/ }))
    expect(users.current?.name).toBe('Ulysse')
    expect(emitted('close')).toHaveLength(1)
  })

  it('adds a user', async () => {
    const { users } = renderDialog()
    await userEvent.type(screen.getByRole('textbox', { name: 'name-form-label' }), 'Noé')
    await userEvent.click(screen.getByRole('button', { name: 'user-dialog-add' }))
    expect(users.current?.name).toBe('Noé')
  })

  it('opens the settings of a user with the gear', async () => {
    const { users, router, emitted } = renderDialog()
    await userEvent.click(screen.getAllByRole('button', { name: 'user-row-settings' })[0])
    await waitFor(() => expect(router.currentRoute.value.name).toBe('settings'))
    expect(users.current?.name).toBe('Ulysse')
    expect(emitted('close')).toHaveLength(1)
  })

  it('deletes a user after typing their name', async () => {
    const { users } = renderDialog()
    await userEvent.click(screen.getAllByRole('button', { name: 'user-row-delete' })[1])
    await userEvent.type(within(confirmDialog()!).getByRole('textbox'), 'Léa')
    await userEvent.click(screen.getByRole('button', { name: 'delete-user-dialog-confirm' }))
    expect(users.users.map((u) => u.name)).toEqual(['Ulysse'])
    expect(confirmDialog()).not.toBeInTheDocument()
  })

  it('keeps the user when the deletion is cancelled', async () => {
    const { users } = renderDialog()
    await userEvent.click(screen.getAllByRole('button', { name: 'user-row-delete' })[1])
    await userEvent.click(screen.getByRole('button', { name: 'delete-user-dialog-cancel' }))
    expect(users.users).toHaveLength(2)
    expect(confirmDialog()).not.toBeInTheDocument()
  })

  it('focuses the new name field when opened to add a child', async () => {
    const { plugins } = setupApp()
    render(UserDialog, { props: { adding: true }, global: { plugins } })
    await waitFor(() => expect(screen.getByRole('textbox', { name: 'name-form-label' })).toHaveFocus())
  })

  it('closes on Escape', async () => {
    const { emitted } = renderDialog()
    await userEvent.keyboard('{Escape}')
    expect(emitted('close')).toHaveLength(1)
  })

  it('changes the language', async () => {
    renderDialog()
    // jsdom's browser language is English: choosing French is a change.
    await userEvent.click(screen.getByRole('button', { name: 'Français' }))
    expect(useSettingsStore().locale).toBe('fr')
  })
})
