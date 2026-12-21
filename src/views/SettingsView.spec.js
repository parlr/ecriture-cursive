import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { setupApp } from '@/components/organisms/testing.js'
import { useSettingsStore } from '@/stores/settings.js'
import { useUsersStore } from '@/stores/users.js'
import SettingsView from './SettingsView.vue'

describe('SettingsView', () => {
  it('names the child the settings belong to', () => {
    const { plugins } = setupApp()
    useUsersStore().addUser('Ulysse')
    useSettingsStore().setLocale('fr')
    const wrapper = mount(SettingsView, { global: { plugins } })
    expect(wrapper.find('h1').text()).toBe('settings-view-title-user(d’Ulysse)')
  })
})
