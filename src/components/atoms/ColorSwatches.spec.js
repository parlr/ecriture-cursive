import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ColorSwatches from './ColorSwatches.vue'

const colors = ['#3b2fc9', '#be185d']

describe('ColorSwatches', () => {
  it('offers each color as a radio, the chosen one checked', () => {
    const wrapper = mount(ColorSwatches, { props: { colors, modelValue: '#be185d' } })
    expect(wrapper.attributes()).toMatchObject({ role: 'radiogroup', 'aria-label': 'color-swatches-label' })
    expect(wrapper.findAll('[role=radio]').map((r) => r.attributes('aria-checked'))).toEqual(['false', 'true'])
  })

  it('emits the picked color', async () => {
    const wrapper = mount(ColorSwatches, { props: { colors, modelValue: '#3b2fc9' } })
    await wrapper.findAll('[role=radio]')[1].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([['#be185d']])
  })
})
