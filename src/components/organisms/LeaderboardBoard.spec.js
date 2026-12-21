import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { useUsersStore } from '@/stores/users.js'
import { setupApp } from './testing.js'
import LeaderboardBoard from './LeaderboardBoard.vue'

describe('LeaderboardBoard', () => {
  it('ranks users by first-try success rate', () => {
    const { plugins } = setupApp()
    const users = useUsersStore()
    users.addUser('Noé')
    users.recordResult({ firstTry: false })
    users.addUser('Ulysse')
    users.recordResult({ firstTry: true })
    const wrapper = mount(LeaderboardBoard, { global: { plugins } })
    const names = wrapper.findAll('ol > li').map((li) => li.find('span').text())
    expect(names).toEqual(['Ulysse', 'Noé'])
  })

  it('says when nobody has played yet', () => {
    const { plugins } = setupApp()
    const wrapper = mount(LeaderboardBoard, { global: { plugins } })
    expect(wrapper.text()).toContain('leaderboard-empty')
  })
})
