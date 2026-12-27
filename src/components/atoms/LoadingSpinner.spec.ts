import { render, screen } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import LoadingSpinner from './LoadingSpinner.vue'

describe('LoadingSpinner', () => {
  it('says what is going on to those who cannot see it turn', () => {
    render(LoadingSpinner, { props: { labelKey: 'loading' } })
    expect(screen.getByRole('status', { name: 'loading' })).toBeInTheDocument()
  })
})
