import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import ResultToast from './ResultToast.vue'

const renderToast = (props: { messageKey?: string; tone?: 'retry' } = {}) => render(ResultToast, { props: { messageKey: 'well-done', score: 0.97, ...props } })

describe('ResultToast', () => {
  it('announces the message with the score', () => {
    renderToast()
    expect(screen.getByRole('status')).toHaveTextContent('well-done')
    expect(screen.getByRole('status')).toHaveTextContent('97 %')
  })

  it('is green on success, accent on retry', () => {
    renderToast()
    renderToast({ tone: 'retry', messageKey: 'try-again' })
    expect(screen.getByText('well-done').parentElement).toHaveClass('bg-ok')
    expect(screen.getByText('try-again').parentElement).toHaveClass('bg-accent')
  })

  it('asks to be dismissed when touched', async () => {
    const { emitted } = renderToast()
    expect(screen.getByRole('status')).toHaveAttribute('title', 'result-toast-dismiss')
    await userEvent.click(screen.getByRole('status'))
    expect(emitted('dismiss')).toHaveLength(1)
  })
})
