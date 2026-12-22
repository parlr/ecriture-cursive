import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { useSettingsStore } from '@/stores/settings.js'
import { useUsersStore } from '@/stores/users.js'
import { setupApp } from './testing.js'
import SettingsPanel from './SettingsPanel.vue'

function mountPanel() {
  const { plugins } = setupApp()
  useUsersStore().addUser('Ulysse')
  return mount(SettingsPanel, { global: { plugins } })
}

describe('SettingsPanel', () => {
  it('switches to random order', async () => {
    const wrapper = mountPanel()
    await wrapper.find('[aria-pressed=false]').trigger('click')
    expect(useSettingsStore().order).toBe('random')
  })

  it('sets the minimum success threshold', async () => {
    const wrapper = mountPanel()
    await wrapper.find('input[type=range]').setValue('88')
    expect(useSettingsStore().threshold).toBe(88)
  })

  it('removes the digits', async () => {
    const wrapper = mountPanel()
    const digits = wrapper.findAll('button').find((b) => b.text() === 'character-picker-digits')
    await digits.trigger('click')
    expect(useSettingsStore().groups.digits).toBe(false)
  })

  it('resets the score of the current user', async () => {
    const wrapper = mountPanel()
    const users = useUsersStore()
    users.recordResult({ firstTry: true })
    await wrapper.find('[data-test=reset-score]').trigger('click')
    expect(users.current.total).toBe(0)
  })

  it('says the settings belong to the current child', () => {
    expect(mountPanel().find('[data-test=scope]').text()).toBe('settings-panel-scope(Ulysse)')
  })

  it('changes the theme color', async () => {
    const wrapper = mountPanel()
    await wrapper.findAll('[role=radio]')[1].trigger('click')
    expect(useSettingsStore().color).not.toBe('#6236ff')
  })

  it('changes the language', async () => {
    const wrapper = mountPanel()
    await wrapper.find('[aria-label=locale-select-label] button[lang=fr]').trigger('click')
    expect(useSettingsStore().locale).toBe('fr')
  })

  it('previews the model font', () => {
    expect(mountPanel().find('[data-test=font-preview]').exists()).toBe(true)
  })

  it('renames the current child', async () => {
    const wrapper = mountPanel()
    const form = wrapper.find('[data-test=rename]')
    expect(form.find('input').element.value).toBe('Ulysse')
    await form.find('input').setValue('Ulysse B.')
    await form.trigger('submit')
    expect(useUsersStore().current.name).toBe('Ulysse B.')
  })
})
