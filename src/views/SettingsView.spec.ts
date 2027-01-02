import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { setupApp } from '@/components/organisms/testing.ts'
import { useSettingsStore } from '@/stores/settings.ts'
import { useUsersStore } from '@/stores/users.ts'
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
    expect(screen.getByText(`app-footer-version(${version})`)).toBeInTheDocument()
  })

  it('opens the support page', async () => {
    const { plugins, router } = setupApp()
    render(SettingsView, { global: { plugins } })
    await userEvent.click(screen.getByRole('link', { name: 'support-view-title' }))
    await router.isReady()
    expect(router.currentRoute.value.name).toBe('support')
  })
})
