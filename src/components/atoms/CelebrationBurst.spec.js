import { render, screen } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import CelebrationBurst from './CelebrationBurst.vue'

describe('CelebrationBurst', () => {
  it('is decoration only, hidden from screen readers', () => {
    const { container } = render(CelebrationBurst)
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true')
  })

  it('throws confetti and a hopping star', () => {
    render(CelebrationBurst)
    expect(screen.getAllByTestId('confetti').length).toBeGreaterThanOrEqual(10)
    expect(screen.getByText('⭐')).toBeInTheDocument()
  })
})
