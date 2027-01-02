import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import PracticeActions from './PracticeActions.vue'

const renderActions = (props: { canCheck?: boolean; canUndo?: boolean; succeeded?: boolean } = {}) =>
  render(PracticeActions, { props: { canCheck: true, canUndo: true, succeeded: false, ...props } })
const button = (name: string) => screen.getByRole('button', { name: `practice-session-${name}` })
const queryButton = (name: string) => screen.queryByRole('button', { name: `practice-session-${name}` })

describe('PracticeActions', () => {
  it('puts a wide check button between labelled undo and skip buttons', () => {
    const { container } = renderActions()
    expect(screen.getAllByRole('button').map((b) => b.textContent.trim())).toEqual([
      'practice-session-undo',
      'practice-session-check',
      'practice-session-skip',
    ])
    expect(container.firstElementChild).toHaveClass('grid-cols-[24%_1fr_24%]')
    expect(button('undo').querySelector('svg')).toHaveClass('lucide-undo')
  })

  it('emits each action', async () => {
    const { emitted } = renderActions()
    for (const action of ['undo', 'check', 'skip']) await userEvent.click(button(action))
    expect(Object.keys(emitted())).toEqual(expect.arrayContaining(['undo', 'check', 'skip']))
  })

  it('disables check when there is nothing new to check', () => {
    renderActions({ canCheck: false })
    expect(button('check')).toBeDisabled()
  })

  it('disables undo when there is no stroke left', () => {
    renderActions({ canUndo: false })
    expect(button('undo')).toBeDisabled()
  })

  it('on success, drops undo and skip and widens the next button', async () => {
    const { container, emitted } = renderActions({ succeeded: true })
    expect(queryButton('undo')).not.toBeInTheDocument()
    expect(queryButton('skip')).not.toBeInTheDocument()
    expect(queryButton('check')).not.toBeInTheDocument()
    expect(container.firstElementChild).toHaveClass('grid-cols-[0%_1fr_0%]')
    expect(button('next')).toHaveClass('col-start-2')
    await userEvent.click(button('next'))
    expect(emitted('next')).toHaveLength(1)
  })
})
