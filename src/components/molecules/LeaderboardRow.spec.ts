import { render, screen } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import LeaderboardRow from './LeaderboardRow.vue'

describe('LeaderboardRow', () => {
  it('shows rank, name, score and rate', () => {
    render(LeaderboardRow, {
      props: { rank: 2, user: { id: 'u1', name: 'Ulysse', firstTry: 12, total: 15 }, highlighted: true },
    })
    expect(screen.getByText('2')).toBeInTheDocument()
    expect(screen.getByText('Ulysse')).toBeInTheDocument()
    expect(screen.getByText('12 / 15 · 80 %')).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: 'leaderboard-row-rate' })).toHaveAttribute('aria-valuenow', '80')
  })
})
