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
})
