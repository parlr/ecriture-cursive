import { render, screen, within } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import CharacterDialog from './CharacterDialog.vue'

const characters = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789']
const renderDialog = (currentIndex = 0) => render(CharacterDialog, { props: { characters, currentIndex } })
const dialog = () => screen.getByRole('dialog', { name: 'character-dialog-title' })
const shown = () => within(dialog()).getAllByRole('listitem').map((item) => item.textContent.trim())
const previous = () => screen.getByRole('button', { name: 'character-dialog-previous' })
const next = () => screen.getByRole('button', { name: 'character-dialog-next' })

describe('CharacterDialog', () => {
  it('shows 26 characters a page, so uppercase and lowercase each fill one', () => {
    renderDialog(0)
    expect(shown()).toEqual([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'])
    expect(screen.getByText('character-dialog-page(1,3)')).toBeInTheDocument()
  })

  it('opens on the page of the current character, marked as current', () => {
    renderDialog(27)
    expect(shown()).toEqual([...'abcdefghijklmnopqrstuvwxyz'])
    expect(screen.getByRole('button', { current: true })).toHaveTextContent('b')
    expect(screen.getByText('character-dialog-page(2,3)')).toBeInTheDocument()
  })

  it('turns the pages and stops at both ends', async () => {
    renderDialog(0)
    expect(previous()).toBeDisabled()
    await userEvent.click(next())
    await userEvent.click(next())
    expect(shown()).toEqual([...'0123456789'])
    expect(next()).toBeDisabled()
    await userEvent.click(previous())
    expect(shown()[0]).toBe('a')
  })

  it('picks a character by its index in the whole list', async () => {
    const { emitted } = renderDialog(0)
    await userEvent.click(next())
    await userEvent.click(screen.getByRole('button', { name: 'c' }))
    expect(emitted('pick')).toEqual([[28]])
  })

  it('closes with the close button, the backdrop or Escape', async () => {
    const { emitted } = renderDialog(0)
    await userEvent.click(screen.getByRole('button', { name: 'character-dialog-close' }))
    await userEvent.click(screen.getByTestId('backdrop'))
    await userEvent.keyboard('{Escape}')
    expect(emitted('close')).toHaveLength(3)
  })
})
