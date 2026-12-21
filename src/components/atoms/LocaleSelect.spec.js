import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import LocaleSelect from './LocaleSelect.vue'

const locales = [
  { code: 'fr', flag: '🇫🇷', name: 'Français' },
  { code: 'en', flag: '🇬🇧', name: 'English' },
]

describe('LocaleSelect', () => {
  it('lists each locale with its flag', () => {
    const wrapper = mount(LocaleSelect, { props: { locales, modelValue: 'fr' } })
    expect(wrapper.findAll('option').map((o) => o.text())).toEqual(['🇫🇷 Français', '🇬🇧 English'])
    expect(wrapper.find('select').attributes('aria-label')).toBe('locale-select-label')
  })

  it('emits the chosen locale code', async () => {
    const wrapper = mount(LocaleSelect, { props: { locales, modelValue: 'fr' } })
    await wrapper.find('select').setValue('en')
    expect(wrapper.emitted('update:modelValue')).toEqual([['en']])
  })
})
