import { render, screen } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import ProgressBar from './ProgressBar.vue'

describe('ProgressBar', () => {
  it('fills to the given share', () => {
    render(ProgressBar, { props: { value: 0.25, labelKey: 'progress' } })
    const bar = screen.getByRole('progressbar', { name: 'progress' })
    expect(bar).toHaveAttribute('aria-valuenow', '25')
    expect(bar.firstElementChild).toHaveStyle({ width: '25%' })
  })
})
