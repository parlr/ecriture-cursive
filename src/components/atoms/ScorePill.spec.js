import { render, screen } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import ScorePill from './ScorePill.vue'

describe('ScorePill', () => {
  it('shows first-try successes over total', () => {
    render(ScorePill, { props: { firstTry: 12, total: 15 } })
    expect(screen.getByLabelText('score-pill-label(12,15)')).toHaveTextContent('12 / 15')
  })

  it('has a compact size for the top bar', () => {
    render(ScorePill, { props: { firstTry: 12, total: 15, compact: true } })
    const pill = screen.getByLabelText('score-pill-label(12,15)')
    expect(pill).toHaveTextContent('12/15')
    expect(pill).toHaveClass('text-xs', 'px-2')
  })
})
