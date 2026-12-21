import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ColorSwatches from './ColorSwatches.vue'

const colors = ['#3b2fc9', '#be185d', '#2e7d32']

describe('ColorSwatches', () => {
  it('offers each color as a radio, the chosen one checked', () => {
    const wrapper = mount(ColorSwatches, { props: { colors, modelValue: '#be185d' } })
    expect(wrapper.attributes()).toMatchObject({ role: 'radiogroup', 'aria-label': 'color-swatches-label' })
    expect(wrapper.findAll('[role=radio]').map((r) => r.attributes('aria-checked'))).toEqual(['false', 'true', 'false'])
  })

  it('emits the picked color', async () => {
    const wrapper = mount(ColorSwatches, { props: { colors, modelValue: '#3b2fc9' } })
    await wrapper.findAll('[role=radio]')[1].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([['#be185d']])
  })

  it('is one tab stop: only the chosen color is focusable', () => {
    const wrapper = mount(ColorSwatches, { props: { colors, modelValue: '#be185d' } })
    expect(wrapper.findAll('[role=radio]').map((r) => r.attributes('tabindex'))).toEqual(['-1', '0', '-1'])
  })

  it('moves the choice with the arrow keys, wrapping around', async () => {
    const wrapper = mount(ColorSwatches, { props: { colors, modelValue: '#3b2fc9' }, attachTo: document.body })
    const radios = wrapper.findAll('[role=radio]')
    await radios[0].trigger('keydown', { key: 'ArrowRight' })
    await radios[0].trigger('keydown', { key: 'ArrowLeft' })
    expect(wrapper.emitted('update:modelValue')).toEqual([['#be185d'], ['#2e7d32']])
    wrapper.unmount()
  })
})
