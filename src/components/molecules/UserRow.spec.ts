import { fireEvent, render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import UserRow from './UserRow.vue'

const user = { id: 'u1', name: 'Ulysse', firstTry: 12, total: 15 }
const renderRow = () => render(UserRow, { props: { user, current: false } })
const row = () => screen.getByTestId('swipe')
const selectButton = () => screen.getByRole('button', { name: /Ulysse/ })
const trash = () => screen.getByRole('button', { name: 'user-row-delete' })

// A finger drag: user-event cannot move a pointer by a given distance with coordinates.
async function swipe(dx: number) {
  await fireEvent.pointerDown(row(), { clientX: 200, clientY: 10, pointerId: 1 })
  await fireEvent.pointerMove(row(), { clientX: 200 + dx, clientY: 12, pointerId: 1 })
  await fireEvent.pointerUp(row(), { clientX: 200 + dx, clientY: 12, pointerId: 1 })
}

describe('UserRow', () => {
  it('selects the user', async () => {
    const { emitted } = renderRow()
    await userEvent.click(selectButton())
    expect(emitted('select')).toEqual([['u1']])
  })

  it('opens the settings of the user with the gear', async () => {
    const { emitted } = renderRow()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'user-row-settings' }))
    expect(emitted('settings')).toEqual([['u1']])
  })

  it('reveals the trash when swiped left', async () => {
    renderRow()
    expect(row()).toHaveAttribute('data-open', 'false')
    await swipe(-80)
    expect(row()).toHaveAttribute('data-open', 'true')
    expect(row()).toHaveClass('rounded-r-none')
    await swipe(80)
    expect(row()).toHaveAttribute('data-open', 'false')
  })

  it('does not select the user at the end of a swipe', async () => {
    const { emitted } = renderRow()
    await swipe(-80)
    await fireEvent.click(selectButton())
    expect(emitted('select')).toBeUndefined()
  })

  it('asks to delete the user with the trash', async () => {
    const { emitted } = renderRow()
    await swipe(-80)
    await userEvent.click(trash())
    expect(emitted('delete')).toEqual([['u1']])
  })

  it('reveals the trash for keyboard users when it gets focus', async () => {
    renderRow()
    await userEvent.tab()
    expect(trash()).toHaveFocus()
    expect(row()).toHaveAttribute('data-open', 'true')
  })
})
