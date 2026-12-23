import { render, screen, within } from '@testing-library/vue'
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
    render(LeaderboardBoard, { global: { plugins } })
    const rows = within(screen.getByRole('list')).getAllByRole('listitem')
    expect(rows[0]).toHaveTextContent('Ulysse')
    expect(rows[1]).toHaveTextContent('Noé')
  })

  it('says when nobody has played yet', () => {
    const { plugins } = setupApp()
    render(LeaderboardBoard, { global: { plugins } })
    expect(screen.getByText('leaderboard-empty')).toBeInTheDocument()
  })
})
