import { render, screen } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { setupApp } from '@/components/organisms/testing.js'
import { useSettingsStore } from '@/stores/settings.js'
import { useUsersStore } from '@/stores/users.js'
import { version } from '../../package.json'
import SettingsView from './SettingsView.vue'

describe('SettingsView', () => {
  it('names the child the settings belong to', () => {
    const { plugins } = setupApp()
    useUsersStore().addUser('Ulysse')
    useSettingsStore().setLocale('fr')
    render(SettingsView, { global: { plugins } })
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('settings-view-title-user(d’Ulysse)')
  })

  it('shows the version of the app at the bottom', () => {
    const { plugins } = setupApp()
    render(SettingsView, { global: { plugins } })
    expect(screen.getByRole('link', { name: `app-footer-version(${version})` })).toBeInTheDocument()
  })
})
