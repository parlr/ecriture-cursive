import { render, screen } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import SparkleBurst from './SparkleBurst.vue'

describe('SparkleBurst', () => {
  it('is decoration only, and never catches the finger', () => {
    const { container } = render(SparkleBurst)
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true')
    expect(container.firstElementChild).toHaveClass('pointer-events-none')
  })

  it('throws golden sparkles all around', () => {
    render(SparkleBurst)
    const sparkles = screen.getAllByTestId('sparkle')
    expect(sparkles.length).toBeGreaterThanOrEqual(10)
    sparkles.forEach((sparkle) => expect(sparkle).toHaveClass('text-gold'))
  })

  it('stays still when the device asks for reduced motion', () => {
    const { container } = render(SparkleBurst)
    expect(container.firstElementChild).toHaveClass('motion-reduce:hidden')
  })
})
