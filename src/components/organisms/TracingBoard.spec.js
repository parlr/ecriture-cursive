import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import TracingBoard from './TracingBoard.vue'

const fonts = { display: '/d.woff2', mask: '/m.woff2' }

// jsdom has no canvas: a stub context lets the board draw and grade.
let pens = []
const stubContext = () => {
  const pen = {
  setTransform() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {}, clearRect() {}, fillText() {}, drawImage() {},
  measureText: () => ({ width: 50, actualBoundingBoxAscent: 70, actualBoundingBoxDescent: 30, actualBoundingBoxLeft: 0, actualBoundingBoxRight: 50 }),
  getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
  }
  pens.push(pen)
  return pen
}
beforeEach(() => {
  pens = []
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(stubContext)
  vi.spyOn(Element.prototype, 'setPointerCapture').mockImplementation(() => {})
})
afterEach(() => vi.restoreAllMocks())

async function drawStroke(wrapper) {
  await flushPromises() // fonts load, then the board renders
  const canvas = wrapper.find('canvas[aria-label]')
  await canvas.trigger('pointerdown', { clientX: 10, clientY: 10 })
  await canvas.trigger('pointermove', { clientX: 20, clientY: 20 })
  await canvas.trigger('pointerup')
}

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

  it('reports each finished stroke without grading it', async () => {
    const wrapper = mount(TracingBoard, { props: { character: 'a', fonts } })
    await drawStroke(wrapper)
    expect(wrapper.emitted('stroke')).toHaveLength(1)
    expect(wrapper.emitted('score')).toBeUndefined()
  })

  it('grades the drawing only when asked to check', async () => {
    const wrapper = mount(TracingBoard, { props: { character: 'a', fonts } })
    await drawStroke(wrapper)
    wrapper.vm.check()
    expect(wrapper.emitted('score')).toHaveLength(1)
  })

  it('does not grade an empty drawing', () => {
    const wrapper = mount(TracingBoard, { props: { character: 'a', fonts } })
    wrapper.vm.check()
    expect(wrapper.emitted('score')).toBeUndefined()
  })

  it('draws in the new ink color when it changes, such as another child', async () => {
    const wrapper = mount(TracingBoard, { props: { character: 'a', fonts, ink: '#3b2fc9' } })
    await flushPromises()
    await wrapper.setProps({ ink: '#2e7d32' })
    expect(pens.at(-1).strokeStyle).toBe('#2e7d32')
  })
})
