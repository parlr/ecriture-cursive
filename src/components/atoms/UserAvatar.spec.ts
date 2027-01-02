import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import UserAvatar from './UserAvatar.vue'

// The avatar is hidden from screen readers: the name next to it says who it is.
const avatar = (props: { name: string; tone?: 'light' | 'muted'; size?: 'sm' }) => render(UserAvatar, { props }).container.firstElementChild

describe('UserAvatar', () => {
  it('shows the initial of the name', () => {
    expect(avatar({ name: 'élise' })).toHaveTextContent(/^É$/)
  })

  it('uses the light tone on dark backgrounds', () => {
    const element = avatar({ name: 'Ulysse', tone: 'light' })
    expect(element).toHaveClass('bg-white')
    expect(element).not.toHaveClass('bg-primary')
  })

  it('comes in a small, discreet version for hints', () => {
    const element = avatar({ name: 'Ulysse', tone: 'muted', size: 'sm' })
    expect(element).toHaveClass('size-6', 'bg-line', 'text-primary')
    expect(element).not.toHaveClass('size-8')
  })
})
