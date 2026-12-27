import { render, screen } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import ResultBadge from './ResultBadge.vue'

describe('ResultBadge', () => {
  it('shows the rounded percentage', () => {
    render(ResultBadge, { props: { score: 0.856 } })
    expect(screen.getByText('86 %')).toBeInTheDocument()
  })

  it('has a success tone', () => {
    render(ResultBadge, { props: { score: 0.97 } })
    expect(screen.getByText('97 %')).toHaveClass('bg-ok')
  })

  it('has a try-again tone', () => {
    render(ResultBadge, { props: { score: 0.5, tone: 'retry' } })
    expect(screen.getByText('50 %')).toHaveClass('bg-accent')
  })
})
