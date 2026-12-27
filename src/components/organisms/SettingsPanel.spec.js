import { fireEvent, render, screen, within } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { useSettingsStore } from '@/stores/settings.js'
import { useUsersStore } from '@/stores/users.js'
import { setupApp } from './testing.js'
import SettingsPanel from './SettingsPanel.vue'

function renderPanel() {
  const { plugins } = setupApp()
  useUsersStore().addUser('Ulysse')
  return render(SettingsPanel, { global: { plugins } })
}

describe('SettingsPanel', () => {
  it('switches to random order', async () => {
    renderPanel()
    await userEvent.click(screen.getByRole('button', { name: 'settings-panel-random' }))
    expect(useSettingsStore().order).toBe('random')
  })

  it('sets the minimum success threshold', async () => {
    renderPanel()
    await fireEvent.update(screen.getByRole('slider', { name: 'settings-panel-threshold' }), '88')
    expect(useSettingsStore().threshold).toBe(88)
  })

  it('removes the digits', async () => {
    renderPanel()
    await userEvent.click(screen.getByRole('button', { name: 'character-picker-digits' }))
    expect(useSettingsStore().groups.digits).toBe(false)
  })

  it('resets the score of the current user', async () => {
    renderPanel()
    const users = useUsersStore()
    users.recordResult({ firstTry: true })
    await userEvent.click(screen.getByRole('button', { name: 'settings-panel-reset' }))
    expect(users.current.total).toBe(0)
  })

  it('says the settings belong to the current child', () => {
    renderPanel()
    expect(screen.getByText('settings-panel-scope(Ulysse)')).toBeInTheDocument()
  })

  it('changes the theme color', async () => {
    renderPanel()
    await userEvent.click(screen.getAllByRole('radio')[1])
    expect(useSettingsStore().color).not.toBe('#6236ff')
  })

  it('changes the language', async () => {
    renderPanel()
    const languages = screen.getByRole('group', { name: 'locale-select-label' })
    await userEvent.click(within(languages).getByRole('button', { name: 'Français' }))
    expect(useSettingsStore().locale).toBe('fr')
  })

  it('previews the model font', async () => {
    renderPanel()
    expect(await screen.findByText('font-preview-sample')).toBeInTheDocument()
  })

  it('renames the current child', async () => {
    renderPanel()
    const name = screen.getByRole('textbox', { name: 'name-form-label' })
    expect(name).toHaveValue('Ulysse')
    await userEvent.clear(name)
    await userEvent.type(name, 'Ulysse B.')
    await userEvent.click(screen.getByRole('button', { name: 'settings-panel-name-save' }))
    expect(useUsersStore().current.name).toBe('Ulysse B.')
  })
})
