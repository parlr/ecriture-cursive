import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { useSettingsStore } from '@/stores/settings.js'
import { useUsersStore } from '@/stores/users.js'
import { setupApp } from './testing.js'
import UserDialog from './UserDialog.vue'

function mountDialog() {
  const { plugins, router } = setupApp()
  const users = useUsersStore()
  users.addUser('Ulysse')
  users.addUser('Léa')
  return { users, router, wrapper: mount(UserDialog, { global: { plugins } }) }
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

  it('opens the settings of a user with the gear', async () => {
    const { users, wrapper, router } = mountDialog()
    await wrapper.findAll('[aria-label=user-row-settings]')[0].trigger('click')
    await flushPromises()
    expect(users.current.name).toBe('Ulysse')
    expect(router.currentRoute.value.name).toBe('settings')
    expect(wrapper.emitted('close')).toHaveLength(1)
  })

  it('deletes a user after typing their name', async () => {
    const { users, wrapper } = mountDialog()
    await wrapper.findAll('[aria-label=user-row-delete]')[1].trigger('click')
    await wrapper.find('[role=alertdialog] input').setValue('Léa')
    await wrapper.find('[role=alertdialog] form').trigger('submit')
    expect(users.users.map((u) => u.name)).toEqual(['Ulysse'])
    expect(wrapper.find('[role=alertdialog]').exists()).toBe(false)
  })

  it('keeps the user when the deletion is cancelled', async () => {
    const { users, wrapper } = mountDialog()
    await wrapper.findAll('[aria-label=user-row-delete]')[1].trigger('click')
    await wrapper.find('[data-test=cancel-delete]').trigger('click')
    expect(users.users).toHaveLength(2)
  })

  it('focuses the new name field when opened to add a child', async () => {
    const { plugins } = setupApp()
    const wrapper = mount(UserDialog, { props: { adding: true }, global: { plugins }, attachTo: document.body })
    await flushPromises()
    expect(document.activeElement).toBe(wrapper.find('[data-test=add-user] input').element)
    wrapper.unmount()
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
    await wrapper.find('button[lang=fr]').trigger('click')
    expect(useSettingsStore().locale).toBe('fr')
  })
})
