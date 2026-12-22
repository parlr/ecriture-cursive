import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import LocaleToggle from './LocaleToggle.vue'

const locales = [
  { code: 'fr', flag: '🇫🇷', name: 'Français' },
  { code: 'en', flag: '🇬🇧', name: 'English' },
]

describe('LocaleToggle', () => {
  it('shows one button per locale, with its flag, and presses the current one', () => {
    const wrapper = mount(LocaleToggle, { props: { locales, modelValue: 'fr' } })
    const buttons = wrapper.findAll('button')
    expect(buttons.map((b) => b.text())).toEqual(['🇫🇷 Français', '🇬🇧 English'])
    expect(buttons.map((b) => b.attributes('aria-pressed'))).toEqual(['true', 'false'])
    expect(wrapper.attributes('aria-label')).toBe('locale-select-label')
  })

  it('emits the chosen locale code', async () => {
    const wrapper = mount(LocaleToggle, { props: { locales, modelValue: 'fr' } })
    await wrapper.findAll('button')[1].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([['en']])
  })
})
