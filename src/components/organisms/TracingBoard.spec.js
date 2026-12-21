import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import TracingBoard from './TracingBoard.vue'

const fonts = { display: '/d.woff2', mask: '/m.woff2' }

describe('TracingBoard', () => {
  it('names the drawing area after the character to trace', () => {
    const wrapper = mount(TracingBoard, { props: { character: 'a', fonts } })
    expect(wrapper.find('canvas[aria-label]').attributes('aria-label')).toBe('tracing-board-label(a)')
  })

  it('emits cleared when the drawing is cleared', () => {
    const wrapper = mount(TracingBoard, { props: { character: 'a', fonts } })
    wrapper.vm.clear()
    expect(wrapper.emitted('cleared')).toHaveLength(1)
  })
})
