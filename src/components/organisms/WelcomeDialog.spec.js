import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { useSettingsStore } from '@/stores/settings.js'
import { useUsersStore } from '@/stores/users.js'
import { setupApp } from './testing.js'
import WelcomeDialog from './WelcomeDialog.vue'

describe('WelcomeDialog', () => {
  it('asks for a name when there is no user', () => {
    const { plugins } = setupApp()
    const wrapper = mount(WelcomeDialog, { global: { plugins } })
    expect(wrapper.find('[role=dialog]').exists()).toBe(true)
  })

  it('creates the first user', async () => {
    const { plugins } = setupApp()
    const wrapper = mount(WelcomeDialog, { global: { plugins } })
    await wrapper.find('input').setValue('Ulysse')
    await wrapper.find('form').trigger('submit')
    expect(useUsersStore().current.name).toBe('Ulysse')
    expect(wrapper.find('[role=dialog]').exists()).toBe(false)
  })

  it('lets the child choose another language', async () => {
    const { plugins } = setupApp()
    const wrapper = mount(WelcomeDialog, { global: { plugins } })
    // jsdom's browser language is English: choosing French is a change.
    await wrapper.find('button[lang=fr]').trigger('click')
    expect(useSettingsStore().locale).toBe('fr')
  })
})
