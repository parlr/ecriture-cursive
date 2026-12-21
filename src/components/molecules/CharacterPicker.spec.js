import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import CharacterPicker from './CharacterPicker.vue'

const props = { characters: 'abc', groups: { uppercase: false, lowercase: true, digits: false } }

describe('CharacterPicker', () => {
  it('emits a group toggle', async () => {
    const wrapper = mount(CharacterPicker, { props })
    await wrapper.findAll('[aria-pressed]')[2].trigger('click')
    expect(wrapper.emitted('toggle-group')).toEqual([['digits', true]])
  })

  it('emits the edited list', async () => {
    const wrapper = mount(CharacterPicker, { props })
    await wrapper.find('textarea').setValue('abcé')
    expect(wrapper.emitted('update:characters')).toEqual([['abcé']])
  })
})
