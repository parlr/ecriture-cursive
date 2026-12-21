import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import UserRow from './UserRow.vue'

const user = { id: 'u1', name: 'Ulysse', firstTry: 12, total: 15 }

describe('UserRow', () => {
  it('selects the user', async () => {
    const wrapper = mount(UserRow, { props: { user, current: false } })
    await wrapper.find('[data-test=select]').trigger('click')
    expect(wrapper.emitted('select')).toEqual([['u1']])
  })

  it('offers renaming only for the current user', () => {
    expect(mount(UserRow, { props: { user, current: false } }).find('[data-test=rename]').exists()).toBe(false)
    expect(mount(UserRow, { props: { user, current: true } }).find('[data-test=rename]').exists()).toBe(true)
  })

  it('emits the new name after renaming', async () => {
    const wrapper = mount(UserRow, { props: { user, current: true } })
    await wrapper.find('[data-test=rename]').trigger('click')
    await wrapper.find('input').setValue('Ulysse B.')
    await wrapper.find('form').trigger('submit')
    expect(wrapper.emitted('rename')).toEqual([['Ulysse B.']])
  })
})
