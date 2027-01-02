import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import PracticePrompt from './PracticePrompt.vue'

const letterButton = () => screen.getByRole('button', { name: /^practice-prompt-change/ })

describe('PracticePrompt', () => {
  it('asks to write the letter, which is a button', () => {
    render(PracticePrompt, { props: { letter: 'A' } })
    expect(screen.getByRole('heading')).toHaveTextContent('practice-session-prompt')
    expect(letterButton()).toHaveAccessibleName('practice-prompt-change(A)')
    expect(letterButton()).toHaveTextContent('A')
    expect(letterButton()).toHaveAttribute('aria-haspopup', 'dialog')
  })

  it('keeps the words around the letter from the translation', () => {
    const $i18n = (_key: string, letter: unknown) => `Écris un « ${letter} »`
    render(PracticePrompt, { props: { letter: 'B' }, global: { mocks: { $i18n } } })
    expect(screen.getByRole('heading')).toHaveTextContent('Écris un « B »', { normalizeWhitespace: true })
  })

  it('looks like a raised button, not a link', () => {
    render(PracticePrompt, { props: { letter: 'A' } })
    expect(letterButton()).toHaveClass('bg-white', 'border-primary', 'shadow-raised')
    expect(letterButton()).not.toHaveClass('underline')
  })

  it('asks to pick another character when the letter is clicked', async () => {
    const { emitted } = render(PracticePrompt, { props: { letter: 'A' } })
    await userEvent.click(letterButton())
    expect(emitted('pick')).toHaveLength(1)
  })
})
