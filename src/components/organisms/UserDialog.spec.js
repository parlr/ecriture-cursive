import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { useSettingsStore } from '@/stores/settings.js'
import { useUsersStore } from '@/stores/users.js'
import { setupApp } from './testing.js'
import UserDialog from './UserDialog.vue'

function mountDialog() {
  const { plugins } = setupApp()
  const users = useUsersStore()
  users.addUser('Ulysse')
  users.addUser('Léa')
  return { users, wrapper: mount(UserDialog, { global: { plugins } }) }
}

describe('UserDialog', () => {
  it('lists every user', () => {
    const { wrapper } = mountDialog()
    expect(wrapper.findAll('li')).toHaveLength(2)
  })

  it('switches to another user and closes', async () => {
    const { users, wrapper } = mountDialog()
    await wrapper.findAll('[data-test=select]')[0].trigger('click')
    expect(users.current.name).toBe('Ulysse')
    expect(wrapper.emitted('close')).toHaveLength(1)
  })

  it('adds a user', async () => {
    const { users, wrapper } = mountDialog()
    await wrapper.find('[data-test=add-user] input').setValue('Noé')
    await wrapper.find('[data-test=add-user]').trigger('submit')
    expect(users.current.name).toBe('Noé')
  })

  it('renames the current user', async () => {
    const { users, wrapper } = mountDialog()
    await wrapper.find('[data-test=rename]').trigger('click')
    await wrapper.find('li form input').setValue('Léa M.')
    await wrapper.find('li form').trigger('submit')
    expect(users.current.name).toBe('Léa M.')
  })

  it('closes on Escape', async () => {
    const { wrapper } = mountDialog()
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    expect(wrapper.emitted('close')).toHaveLength(1)
    wrapper.unmount()
  })

  it('changes the language', async () => {
    const { wrapper } = mountDialog()
    // jsdom's browser language is English: choosing French is a change.
    await wrapper.find('select').setValue('fr')
    expect(useSettingsStore().locale).toBe('fr')
  })
})
