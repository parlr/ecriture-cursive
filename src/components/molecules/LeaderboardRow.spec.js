import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import LeaderboardRow from './LeaderboardRow.vue'

describe('LeaderboardRow', () => {
  it('shows rank, name, score and rate', () => {
    const wrapper = mount(LeaderboardRow, {
      props: { rank: 2, user: { name: 'Ulysse', firstTry: 12, total: 15 }, highlighted: true },
    })
    expect(wrapper.text()).toContain('2')
    expect(wrapper.text()).toContain('Ulysse')
    expect(wrapper.text()).toContain('12 / 15')
    expect(wrapper.text()).toContain('80 %')
  })
})
