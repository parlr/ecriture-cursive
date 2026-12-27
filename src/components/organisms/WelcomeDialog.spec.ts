import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { useSettingsStore } from '@/stores/settings.ts'
import { useUsersStore } from '@/stores/users.ts'
import { setupApp } from './testing.ts'
import WelcomeDialog from './WelcomeDialog.vue'

const renderDialog = () => render(WelcomeDialog, { global: { plugins: setupApp().plugins } })
const dialog = () => screen.queryByRole('dialog', { name: 'welcome-dialog-title' })

describe('WelcomeDialog', () => {
  it('asks for a name when there is no user', () => {
    renderDialog()
    expect(dialog()).toBeInTheDocument()
  })

  it('creates the first user', async () => {
    renderDialog()
    await userEvent.type(screen.getByRole('textbox', { name: 'name-form-label' }), 'Ulysse')
    await userEvent.click(screen.getByRole('button', { name: 'welcome-dialog-start' }))
    expect(useUsersStore().current?.name).toBe('Ulysse')
    expect(dialog()).not.toBeInTheDocument()
  })

  it('lets the child choose another language', async () => {
    renderDialog()
    // jsdom's browser language is English: choosing French is a change.
    await userEvent.click(screen.getByRole('button', { name: 'Français' }))
    expect(useSettingsStore().locale).toBe('fr')
  })
})
