import { render, screen, waitFor } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { useUsersStore } from '@/stores/users.js'
import { setupApp } from './testing.js'
import TopBar from './TopBar.vue'

function renderWithUlysse() {
  const { plugins, router } = setupApp()
  const users = useUsersStore()
  users.addUser('Ulysse')
  users.recordResult({ firstTry: true })
  render(TopBar, { global: { plugins } })
  return { router }
}
const userMenu = () => screen.getByRole('button', { name: /Ulysse/ })
const plus = () => screen.getByRole('button', { name: 'top-bar-add-user' })

describe('TopBar', () => {
  it('shows the current user and score', () => {
    renderWithUlysse()
    expect(screen.getByRole('banner')).toHaveTextContent('Ulysse')
    expect(screen.getByRole('banner')).toHaveTextContent('1/1')
  })

  it('opens the user dialog from the name', async () => {
    renderWithUlysse()
    const menu = userMenu()
    await userEvent.click(menu)
    expect(screen.getByRole('dialog', { name: 'user-dialog-title' })).toBeInTheDocument()
    expect(menu).toHaveAttribute('aria-expanded', 'true')
  })

  it('goes to the leaderboard', async () => {
    const { router } = renderWithUlysse()
    await userEvent.click(screen.getByRole('button', { name: 'top-bar-leaderboard' }))
    await waitFor(() => expect(router.currentRoute.value.name).toBe('leaderboard'))
  })

  it('has no arrow after the name', () => {
    renderWithUlysse()
    expect(userMenu()).not.toHaveTextContent('▾')
  })

  it('opens the user dialog to add a child with the raised plus button', async () => {
    renderWithUlysse()
    expect(plus()).toHaveClass('bg-accent', 'rounded-full', 'shadow-raised-accent')
    await userEvent.click(plus())
    expect(screen.getByRole('dialog', { name: 'user-dialog-title' })).toBeInTheDocument()
    await waitFor(() => expect(screen.getByRole('textbox', { name: 'name-form-label' })).toHaveFocus())
  })

  it('shows the score right after the name', () => {
    renderWithUlysse()
    expect(userMenu()).toHaveTextContent('1/1')
  })

  it('puts the plus button in the middle of the bar', () => {
    renderWithUlysse()
    const columns = screen.getByRole('banner').children
    expect(columns).toHaveLength(3)
    expect(columns[1]).toBe(plus())
  })
})
