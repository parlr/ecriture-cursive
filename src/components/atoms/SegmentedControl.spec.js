import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SegmentedControl from './SegmentedControl.vue'

const options = [
  { value: 'alphabetical', labelKey: 'alpha' },
  { value: 'random', labelKey: 'random' },
]

describe('SegmentedControl', () => {
  it('marks the selected option', () => {
    const wrapper = mount(SegmentedControl, { props: { options, modelValue: 'random' } })
    const pressed = wrapper.findAll('button').map((b) => b.attributes('aria-pressed'))
    expect(pressed).toEqual(['false', 'true'])
  })

  it('emits the chosen value', async () => {
    const wrapper = mount(SegmentedControl, { props: { options, modelValue: 'random' } })
    await wrapper.findAll('button')[0].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([['alphabetical']])
  })
})
