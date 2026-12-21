import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import BaseRange from './BaseRange.vue'

const props = { labelKey: 'threshold', min: 80, max: 99, modelValue: 95 }

describe('BaseRange', () => {
  it('labels the slider and shows its value in percent', () => {
    const wrapper = mount(BaseRange, { props })
    const input = wrapper.find('input[type=range]')
    expect(input.attributes()).toMatchObject({ 'aria-label': 'threshold', min: '80', max: '99' })
    expect(wrapper.find('output').text()).toBe('95 %')
  })

  it('emits the chosen value as a number', async () => {
    const wrapper = mount(BaseRange, { props })
    await wrapper.find('input').setValue('87')
    expect(wrapper.emitted('update:modelValue')).toEqual([[87]])
  })
})
