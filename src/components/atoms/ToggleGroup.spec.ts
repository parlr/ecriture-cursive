import { render, screen, within } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import ToggleGroup from './ToggleGroup.vue'
import type { ToggleOption } from './toggleOption.ts'

const options = [
  { value: 'upper', labelKey: 'uppercase' },
  { value: 'lower', labelKey: 'lowercase' },
  { value: 'digits', labelKey: 'digits' },
]

const renderGroup = (props: { options?: ToggleOption[]; pressed?: string[]; tone?: 'secondary' } = {}) =>
  render(ToggleGroup, { props: { labelKey: 'characters', options, pressed: [], ...props } })
const button = (name: string) => screen.getByRole('button', { name })

describe('ToggleGroup', () => {
  it('joins its options in one named group', () => {
    renderGroup()
    const group = within(screen.getByRole('group', { name: 'characters' }))
    expect(group.getAllByRole('button').map((b) => b.textContent.trim())).toEqual(['uppercase', 'lowercase', 'digits'])
  })

  it('presses every option in use, one or many', () => {
    renderGroup({ pressed: ['upper', 'digits'] })
    expect(button('uppercase')).toHaveAttribute('aria-pressed', 'true')
    expect(button('lowercase')).toHaveAttribute('aria-pressed', 'false')
    expect(button('digits')).toHaveAttribute('aria-pressed', 'true')
  })

  it('keeps a pressed option down, and the others raised', () => {
    renderGroup({ pressed: ['upper'] })
    expect(button('uppercase')).toHaveClass('translate-y-1', 'shadow-sunken-primary')
    expect(button('lowercase')).toHaveClass('shadow-raised-soft')
    expect(button('lowercase')).not.toHaveClass('translate-y-1')
  })

  it('emits the tapped option with its opposite state', async () => {
    const { emitted } = renderGroup({ pressed: ['upper'] })
    await userEvent.click(button('uppercase'))
    await userEvent.click(button('lowercase'))
    expect(emitted('toggle')).toEqual([
      ['upper', false],
      ['lower', true],
    ])
  })

  it('comes in a lighter secondary tone', () => {
    renderGroup({ pressed: ['upper'], tone: 'secondary' })
    expect(button('uppercase')).toHaveClass('bg-tint', 'shadow-sunken-tint')
  })

  it('can show an icon before a label', () => {
    const { container } = renderGroup({ options: [{ value: 'url', labelKey: 'web', icon: 'web' }] })
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    expect(button('web')).toBeInTheDocument()
  })

  it('can show a flag and a name in its own language, which is not translated', () => {
    renderGroup({ options: [{ value: 'fr', label: 'Français', emoji: '🇫🇷', lang: 'fr' }] })
    expect(button('Français')).toHaveTextContent('🇫🇷 Français')
    expect(button('Français')).toHaveAttribute('lang', 'fr')
  })
})
