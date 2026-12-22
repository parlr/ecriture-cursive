import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import TracingBoard from './TracingBoard.vue'

const fonts = { display: '/d.woff2', mask: '/m.woff2' }

// jsdom has no canvas: a stub context lets the board draw and grade.
let pens = []
let byCanvas = new WeakMap()
// Like a real canvas, each canvas keeps one context.
function stubContext() {
  if (byCanvas.has(this)) return byCanvas.get(this)
  const pen = {
  setTransform() {}, beginPath() {}, moveTo: vi.fn(), lineTo() {}, stroke() {}, clearRect: vi.fn(), fillText() {}, drawImage() {},
  measureText: () => ({ width: 50, actualBoundingBoxAscent: 70, actualBoundingBoxDescent: 30, actualBoundingBoxLeft: 0, actualBoundingBoxRight: 50 }),
  getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
  }
  pens.push(pen)
  byCanvas.set(this, pen)
  return pen
}
beforeEach(() => {
  pens = []
  byCanvas = new WeakMap()
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(stubContext)
  vi.spyOn(Element.prototype, 'setPointerCapture').mockImplementation(() => {})
})
afterEach(() => vi.restoreAllMocks())

async function drawStroke(wrapper, at = 10) {
  await flushPromises() // fonts load, then the board renders
  const canvas = wrapper.find('canvas[aria-label]')
  await canvas.trigger('pointerdown', { clientX: at, clientY: at })
  await canvas.trigger('pointermove', { clientX: at + 10, clientY: at + 10 })
  await canvas.trigger('pointerup')
}

const drawPen = () => pens[1] // pens[0] draws the model, pens[1] the child's ink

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

  it('undoes the last stroke and redraws the ones before it', async () => {
    const wrapper = mount(TracingBoard, { props: { character: 'a', fonts } })
    await drawStroke(wrapper, 10)
    await drawStroke(wrapper, 50)
    drawPen().moveTo.mockClear()
    drawPen().clearRect.mockClear()
    wrapper.vm.undo()
    expect(drawPen().clearRect).toHaveBeenCalled()
    expect(drawPen().moveTo.mock.calls).toEqual([[10, 10]])
    expect(wrapper.emitted('undone')).toEqual([[1]])
  })

  it('undoes stroke after stroke, down to a blank board that has nothing to check', async () => {
    const wrapper = mount(TracingBoard, { props: { character: 'a', fonts } })
    await drawStroke(wrapper)
    wrapper.vm.undo()
    wrapper.vm.undo()
    expect(wrapper.emitted('undone')).toEqual([[0], [0]])
    wrapper.vm.check()
    expect(wrapper.emitted('score')).toBeUndefined()
  })

  it('ignores a second finger, such as a palm, while a stroke is in progress', async () => {
    const wrapper = mount(TracingBoard, { props: { character: 'a', fonts } })
    await flushPromises()
    const canvas = wrapper.find('canvas[aria-label]')
    await canvas.trigger('pointerdown', { pointerId: 1, clientX: 10, clientY: 10 })
    await canvas.trigger('pointerdown', { pointerId: 2, clientX: 90, clientY: 90 })
    await canvas.trigger('pointerup', { pointerId: 2 })
    expect(wrapper.emitted('stroke')).toBeUndefined()
    await canvas.trigger('pointerup', { pointerId: 1 })
    expect(wrapper.emitted('stroke')).toHaveLength(1)
    expect(drawPen().moveTo.mock.calls).toEqual([[10, 10]])
  })

  describe('when the board changes size, such as entering fullscreen', () => {
    let box
    let resized
    beforeEach(() => {
      box = { left: 0, top: 0, width: 200, height: 100 }
      vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(() => ({ ...box }))
      vi.stubGlobal(
        'ResizeObserver',
        class {
          constructor(callback) {
            resized = callback
          }
          observe() {}
          disconnect() {}
        },
      )
    })
    afterEach(() => vi.unstubAllGlobals())

    async function resizeTo(width, height) {
      box = { ...box, width, height }
      drawPen().moveTo.mockClear()
      resized()
    }

    // At 200 × 100 the glyph is 94 px tall, centred on x 100, baseline 69; at 400 × 200, twice that.
    it('keeps the ink on the letter, scaled with it', async () => {
      const wrapper = mount(TracingBoard, { props: { character: 'a', fonts } })
      await drawStroke(wrapper, 90) // 10 px left of the centre, 21 px under the baseline
      await resizeTo(400, 200)
      expect(drawPen().moveTo.mock.calls).toEqual([[180, 180]])
      expect(drawPen().lineWidth).toBe(13)
    })

    it('can still undo and check the ink it kept', async () => {
      const wrapper = mount(TracingBoard, { props: { character: 'a', fonts } })
      await drawStroke(wrapper, 100)
      await resizeTo(400, 200)
      wrapper.vm.check()
      expect(wrapper.emitted('score')).toHaveLength(1)
      wrapper.vm.undo()
      expect(wrapper.emitted('undone')).toEqual([[0]])
    })
  })
})
