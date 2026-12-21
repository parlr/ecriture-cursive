import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import BaseInput from './BaseInput.vue'

describe('BaseInput', () => {
  it('labels the field with the translated text', () => {
    const wrapper = mount(BaseInput, { props: { labelKey: 'name', modelValue: '' } })
    expect(wrapper.attributes('aria-label')).toBe('name')
  })

  it('emits the typed value', async () => {
    const wrapper = mount(BaseInput, { props: { labelKey: 'name', modelValue: '' } })
    await wrapper.setValue('Ulysse')
    expect(wrapper.emitted('update:modelValue')).toEqual([['Ulysse']])
  })
})
