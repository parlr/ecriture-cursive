import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import UserRow from './UserRow.vue'

const user = { id: 'u1', name: 'Ulysse', firstTry: 12, total: 15 }

async function swipe(wrapper, dx) {
  const row = wrapper.find('[data-test=swipe]')
  await row.trigger('pointerdown', { clientX: 200, clientY: 10, pointerId: 1 })
  await row.trigger('pointermove', { clientX: 200 + dx, clientY: 12, pointerId: 1 })
  await row.trigger('pointerup', { clientX: 200 + dx, clientY: 12, pointerId: 1 })
}

describe('UserRow', () => {
  it('selects the user', async () => {
    const wrapper = mount(UserRow, { props: { user, current: false } })
    await wrapper.find('[data-test=select]').trigger('click')
    expect(wrapper.emitted('select')).toEqual([['u1']])
  })

  it('opens the settings of the user with the gear', async () => {
    const wrapper = mount(UserRow, { props: { user, current: false } })
    expect(wrapper.find('[data-test=rename]').exists()).toBe(false)
    await wrapper.find('[aria-label=user-row-settings]').trigger('click')
    expect(wrapper.emitted('settings')).toEqual([['u1']])
  })

  it('reveals the trash when swiped left', async () => {
    const wrapper = mount(UserRow, { props: { user, current: false } })
    expect(wrapper.find('[data-test=swipe]').attributes('data-open')).toBe('false')
    await swipe(wrapper, -80)
    expect(wrapper.find('[data-test=swipe]').attributes('data-open')).toBe('true')
    expect(wrapper.find('[data-test=swipe]').classes()).toContain('rounded-r-none')
    await swipe(wrapper, 80)
    expect(wrapper.find('[data-test=swipe]').attributes('data-open')).toBe('false')
  })

  it('does not select the user at the end of a swipe', async () => {
    const wrapper = mount(UserRow, { props: { user, current: false } })
    await swipe(wrapper, -80)
    await wrapper.find('[data-test=select]').trigger('click')
    expect(wrapper.emitted('select')).toBeUndefined()
  })

  it('asks to delete the user with the trash', async () => {
    const wrapper = mount(UserRow, { props: { user, current: false } })
    await swipe(wrapper, -80)
    await wrapper.find('[aria-label=user-row-delete]').trigger('click')
    expect(wrapper.emitted('delete')).toEqual([['u1']])
  })

  it('reveals the trash for keyboard users when it gets focus', async () => {
    const wrapper = mount(UserRow, { props: { user, current: false } })
    await wrapper.find('[aria-label=user-row-delete]').trigger('focus')
    expect(wrapper.find('[data-test=swipe]').attributes('data-open')).toBe('true')
  })
})
