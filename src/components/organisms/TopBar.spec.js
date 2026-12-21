import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { useUsersStore } from '@/stores/users.js'
import { setupApp } from './testing.js'
import TopBar from './TopBar.vue'

function mountWithUlysse() {
  const { plugins, router } = setupApp()
  const users = useUsersStore()
  users.addUser('Ulysse')
  users.recordResult({ firstTry: true })
  return { wrapper: mount(TopBar, { global: { plugins } }), router }
}

describe('TopBar', () => {
  it('shows the current user and score', () => {
    const { wrapper } = mountWithUlysse()
    expect(wrapper.text()).toContain('Ulysse')
    expect(wrapper.text()).toContain('1 / 1')
  })

  it('opens the user dialog from the name', async () => {
    const { wrapper } = mountWithUlysse()
    await wrapper.find('[data-test=user-menu]').trigger('click')
    expect(wrapper.find('[role=dialog]').exists()).toBe(true)
  })

  it('goes to the leaderboard', async () => {
    const { wrapper, router } = mountWithUlysse()
    await wrapper.find('[aria-label=top-bar-leaderboard]').trigger('click')
    await router.isReady()
    expect(router.currentRoute.value.name).toBe('leaderboard')
  })

  it('has no arrow after the name', () => {
    const { wrapper } = mountWithUlysse()
    expect(wrapper.find('[data-test=user-menu]').text()).not.toContain('▾')
  })

  it('opens the user dialog to add a child with the raised plus button', async () => {
    const { wrapper } = mountWithUlysse()
    const plus = wrapper.find('[aria-label=top-bar-add-user]')
    expect(plus.classes()).toContain('shadow-raised-dark')
    await plus.trigger('click')
    expect(wrapper.findComponent({ name: 'UserDialog' }).props('adding')).toBe(true)
  })
})
