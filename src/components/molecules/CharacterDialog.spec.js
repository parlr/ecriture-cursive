import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import CharacterDialog from './CharacterDialog.vue'

const characters = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789']
const mountDialog = (currentIndex = 0) =>
  mount(CharacterDialog, { props: { characters, currentIndex }, attachTo: document.body })
const shown = (wrapper) => wrapper.findAll('[data-test=character]').map((b) => b.text())

describe('CharacterDialog', () => {
  it('shows 26 characters a page, so uppercase and lowercase each fill one', () => {
    const wrapper = mountDialog(0)
    expect(shown(wrapper)).toEqual([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'])
    expect(wrapper.text()).toContain('character-dialog-page(1,3)')
    wrapper.unmount()
  })

  it('opens on the page of the current character, marked as current', () => {
    const wrapper = mountDialog(27)
    expect(shown(wrapper)).toEqual([...'abcdefghijklmnopqrstuvwxyz'])
    expect(wrapper.find('[aria-current=true]').text()).toBe('b')
    expect(wrapper.text()).toContain('character-dialog-page(2,3)')
    wrapper.unmount()
  })

  it('turns the pages and stops at both ends', async () => {
    const wrapper = mountDialog(0)
    expect(wrapper.find('[data-test=previous]').attributes('disabled')).toBeDefined()
    await wrapper.find('[data-test=next]').trigger('click')
    await wrapper.find('[data-test=next]').trigger('click')
    expect(shown(wrapper)).toEqual([...'0123456789'])
    expect(wrapper.find('[data-test=next]').attributes('disabled')).toBeDefined()
    await wrapper.find('[data-test=previous]').trigger('click')
    expect(shown(wrapper)[0]).toBe('a')
    wrapper.unmount()
  })

  it('picks a character by its index in the whole list', async () => {
    const wrapper = mountDialog(0)
    await wrapper.find('[data-test=next]').trigger('click')
    await wrapper.findAll('[data-test=character]')[2].trigger('click')
    expect(wrapper.emitted('pick')).toEqual([[28]])
    wrapper.unmount()
  })

  it('closes with the close button, the backdrop or Escape', async () => {
    const wrapper = mountDialog(0)
    await wrapper.find('[data-test=close]').trigger('click')
    await wrapper.find('[data-test=backdrop]').trigger('click')
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    expect(wrapper.emitted('close')).toHaveLength(3)
    wrapper.unmount()
  })
})
