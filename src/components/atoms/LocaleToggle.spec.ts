import { render, screen, within } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { Locale } from '@/domain/locales.ts'
import LocaleToggle from './LocaleToggle.vue'

const locales: Locale[] = [
  { code: 'fr', flag: '🇫🇷', name: 'Français' },
  { code: 'en', flag: '🇬🇧', name: 'English' },
]

describe('LocaleToggle', () => {
  it('shows one button per locale, with its flag, and presses the current one', () => {
    render(LocaleToggle, { props: { locales, modelValue: 'fr' } })
    const buttons = within(screen.getByRole('group', { name: 'locale-select-label' })).getAllByRole('button')
    expect(buttons.map((b) => b.textContent.trim())).toEqual(['🇫🇷 Français', '🇬🇧 English'])
    expect(screen.getByRole('button', { pressed: true })).toHaveAccessibleName('Français')
    expect(screen.getByRole('button', { pressed: false })).toHaveAccessibleName('English')
  })

  it('emits the chosen locale code', async () => {
    const { emitted } = render(LocaleToggle, { props: { locales, modelValue: 'fr' } })
    await userEvent.click(screen.getByRole('button', { name: 'English' }))
    expect(emitted('update:modelValue')).toEqual([['en']])
  })
})
