import { fireEvent, render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { FontUrls } from '@/domain/fonts.ts'
import { loadModelFonts } from '@/services/fontFaces.ts'
import TracingBoard from './TracingBoard.vue'

vi.mock('@/services/fontFaces.ts', () => ({ loadModelFonts: vi.fn() }))

const fonts = { display: '/d.woff2', mask: '/m.woff2' }

// The practice screen drives the board through its exposed methods: this host does the same with buttons.
const Host = {
  components: { TracingBoard },
  inheritAttrs: false,
  data: () => ({ away: false }),
  template: `
    <KeepAlive><TracingBoard v-if="!away" ref="board" v-bind="$attrs" /></KeepAlive>
    <button @click="away = !away">{{ away ? 'come back' : 'leave' }}</button>
    <button @click="$refs.board.check()">check</button>
    <button @click="$refs.board.undo()">undo</button>
    <button @click="$refs.board.clear()">clear</button>
  `,
}
const createEvents = () => ({ score: vi.fn(), stroke: vi.fn(), cleared: vi.fn(), undone: vi.fn() })
let events: ReturnType<typeof createEvents>
function renderBoard(attrs = {}) {
  events = createEvents()
  const listeners = { onScore: events.score, onStroke: events.stroke, onCleared: events.cleared, onUndone: events.undone }
  return render(Host, { attrs: { character: 'a', fonts, ...listeners, ...attrs } })
}
const board = () => screen.getByRole('img', { name: 'tracing-board-label(a)' })
const press = (name: string) => userEvent.click(screen.getByRole('button', { name }))

// jsdom has no canvas: a stub context lets the board draw and grade.
const createPen = () => ({
  font: '',
  lineWidth: 0,
  strokeStyle: '',
  setTransform() {},
  beginPath() {},
  moveTo: vi.fn<(x: number, y: number) => void>(),
  lineTo() {},
  stroke() {},
  clearRect: vi.fn(),
  fillText: vi.fn<(text: string, x: number, y: number) => void>(),
  drawImage() {},
  strokeText: vi.fn(),
  strokeRect: vi.fn(),
  setLineDash() {},
  measureText: () => ({
    width: 50,
    actualBoundingBoxAscent: 70,
    actualBoundingBoxDescent: 30,
    actualBoundingBoxLeft: 0,
    actualBoundingBoxRight: 50,
  }),
  getImageData: (_x: number, _y: number, w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }),
})
type PenStub = ReturnType<typeof createPen>
let pens: PenStub[] = []
let byCanvas = new WeakMap<HTMLCanvasElement, PenStub>()
// Like a real canvas, each canvas keeps one context.
function stubContext(this: HTMLCanvasElement) {
  const known = byCanvas.get(this)
  if (known) return known
  const pen = createPen()
  pens.push(pen)
  byCanvas.set(this, pen)
  return pen
}
const lastPen = () => pens[pens.length - 1]
// Each font file loads as a family named after it, so tests can see which fonts draw.
const loadedFonts = ({ display, mask }: FontUrls) => ({ display: `"font:${display}"`, mask: `"font:${mask}"` })
beforeEach(() => {
  vi.mocked(loadModelFonts).mockImplementation(async (urls) => loadedFonts(urls))
  pens = []
  byCanvas = new WeakMap()
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(stubContext as unknown as HTMLCanvasElement['getContext'])
  vi.spyOn(Element.prototype, 'setPointerCapture').mockImplementation(() => {})
})
afterEach(() => vi.restoreAllMocks())

// A finger stroke at given coordinates: user-event cannot place a pointer at client coordinates.
async function drawStroke(at = 10, area = board()) {
  await flushPromises() // fonts load, then the board renders
  await fireEvent.pointerDown(area, { clientX: at, clientY: at })
  await fireEvent.pointerMove(area, { clientX: at + 10, clientY: at + 10 })
  await fireEvent.pointerUp(area)
}

const drawPen = () => pens[1] // pens[0] draws the model, pens[1] the child's ink

describe('TracingBoard', () => {
  it('names the drawing area after the character to trace', () => {
    renderBoard()
    expect(board()).toBeInTheDocument()
  })

  it('emits cleared when the drawing is cleared', async () => {
    renderBoard()
    await press('clear')
    expect(events.cleared).toHaveBeenCalledTimes(1)
  })

  it('reports each finished stroke without grading it', async () => {
    renderBoard()
    await drawStroke()
    expect(events.stroke).toHaveBeenCalledTimes(1)
    expect(events.score).not.toHaveBeenCalled()
  })

  it('grades the drawing only when asked to check', async () => {
    renderBoard()
    await drawStroke()
    await press('check')
    expect(events.score).toHaveBeenCalledTimes(1)
  })

  it('does not grade an empty drawing', async () => {
    renderBoard()
    await press('check')
    expect(events.score).not.toHaveBeenCalled()
  })

  it('draws in the new ink color when it changes, such as another child', async () => {
    const { rerender } = renderBoard({ ink: '#3b2fc9' })
    await flushPromises()
    await rerender({ ink: '#2e7d32' })
    expect(lastPen().strokeStyle).toBe('#2e7d32')
  })

  it('undoes the last stroke and redraws the ones before it', async () => {
    renderBoard()
    await drawStroke(10)
    await drawStroke(50)
    drawPen().moveTo.mockClear()
    drawPen().clearRect.mockClear()
    await press('undo')
    expect(drawPen().clearRect).toHaveBeenCalled()
    expect(drawPen().moveTo.mock.calls).toEqual([[10, 10]])
    expect(events.undone.mock.calls).toEqual([[1]])
  })

  it('undoes stroke after stroke, down to a blank board that has nothing to check', async () => {
    renderBoard()
    await drawStroke()
    await press('undo')
    await press('undo')
    expect(events.undone.mock.calls).toEqual([[0], [0]])
    await press('check')
    expect(events.score).not.toHaveBeenCalled()
  })

  it('ignores a second finger, such as a palm, while a stroke is in progress', async () => {
    renderBoard()
    await flushPromises()
    await fireEvent.pointerDown(board(), { pointerId: 1, clientX: 10, clientY: 10 })
    await fireEvent.pointerDown(board(), { pointerId: 2, clientX: 90, clientY: 90 })
    await fireEvent.pointerUp(board(), { pointerId: 2 })
    expect(events.stroke).not.toHaveBeenCalled()
    await fireEvent.pointerUp(board(), { pointerId: 1 })
    expect(events.stroke).toHaveBeenCalledTimes(1)
    expect(drawPen().moveTo.mock.calls).toEqual([[10, 10]])
  })

  it('ends the stroke in progress when the child leaves the screen, and draws again on return', async () => {
    renderBoard()
    await flushPromises()
    await fireEvent.pointerDown(board(), { clientX: 10, clientY: 10 })
    await press('leave')
    expect(events.stroke).toHaveBeenCalledTimes(1)
    await press('come back')
    await drawStroke(50)
    expect(events.stroke).toHaveBeenCalledTimes(2)
  })

  it('shows the font it draws and grades with', async () => {
    renderBoard()
    await drawStroke()
    expect(pens[0].font).toContain('"font:/d.woff2"')
    await press('check')
    expect(lastPen().font).toContain('"font:/m.woff2"')
  })

  it('draws no letter before its font is ready, even when the board gets its size', async () => {
    let arrive = () => {}
    let resized = () => {}
    vi.mocked(loadModelFonts).mockImplementation((urls) => new Promise((resolve) => (arrive = () => resolve(loadedFonts(urls)))))
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resized = callback
        }
        observe() {}
        disconnect() {}
      },
    )
    renderBoard()
    resized()
    await flushPromises()
    expect(pens.flatMap((pen) => pen.fillText.mock.calls)).toEqual([])
    arrive()
    await flushPromises()
    expect(pens[0].fillText).toHaveBeenCalledTimes(1)
    expect(pens[0].font).toContain('"font:/d.woff2"')
    vi.unstubAllGlobals()
  })

  it('draws in the new font when it changes in the settings', async () => {
    const { rerender } = renderBoard()
    await flushPromises()
    await rerender({ fonts: { display: '/other.woff2', mask: '/other.woff2' } })
    await flushPromises()
    expect(pens[0].font).toContain('"font:/other.woff2"')
  })

  describe('when the board changes size, such as entering fullscreen', () => {
    let box: { left: number; top: number; width: number; height: number }
    let resized: () => void
    beforeEach(() => {
      box = { left: 0, top: 0, width: 200, height: 100 }
      vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(() => ({ ...box }) as DOMRect)
      vi.stubGlobal(
        'ResizeObserver',
        class {
          constructor(callback: () => void) {
            resized = callback
          }
          observe() {}
          disconnect() {}
        },
      )
    })
    afterEach(() => vi.unstubAllGlobals())

    async function resizeTo(width: number, height: number) {
      box = { ...box, width, height }
      drawPen().moveTo.mockClear()
      resized()
    }

    // At 200 × 100 the glyph is 94 px tall, centred on x 100, baseline 69; at 400 × 200, twice that.
    it('keeps the ink on the letter, scaled with it', async () => {
      renderBoard()
      await drawStroke(90) // 10 px left of the centre, 21 px under the baseline
      await resizeTo(400, 200)
      expect(drawPen().moveTo.mock.calls).toEqual([[180, 180]])
      expect(drawPen().lineWidth).toBe(13)
    })

    // The stub measures every text 50 px wide, so two spaces cover each half of a 200 px board.
    it('rules the lines to both edges on a phone, with the letter as big as the board allows', async () => {
      renderBoard()
      await flushPromises()
      expect(pens[0].font).toContain('94px')
      expect(pens[0].fillText).toHaveBeenLastCalledWith('  a  ', 100, 69)
    })

    it('surrounds the letter with one space on each side on a tablet', async () => {
      box = { ...box, width: 1000 }
      renderBoard()
      await flushPromises()
      expect(pens[0].fillText).toHaveBeenLastCalledWith(' a ', 500, 69)
    })

    it('grades against the letter alone, without its spaces', async () => {
      renderBoard()
      await drawStroke(100)
      await press('check')
      expect(lastPen().fillText.mock.calls.map(([text]) => text)).toEqual(['a'])
    })

    // A square glyph fills 94 px of the 100 px board: x 100, baseline 86, its em square from y 3.
    describe('with a Chinese, Japanese or Korean character', () => {
      const square = () => screen.getByRole('img', { name: 'tracing-board-label(水)' })

      it('draws it alone, sized on its em square', async () => {
        renderBoard({ character: '水' })
        await flushPromises()
        expect(pens[0].fillText).toHaveBeenLastCalledWith('水', 100, 86)
      })

      it('draws a 田 practice grid around it', async () => {
        renderBoard({ character: '水' })
        await flushPromises()
        expect(pens[0].strokeRect).toHaveBeenCalledWith(53, 3, 94, 94)
      })

      it('writes with a narrow pen, so close strokes stay apart', async () => {
        renderBoard({ character: '水' })
        await flushPromises()
        expect(drawPen().lineWidth).toBe(4) // a Latin letter this size gets 7
      })

      it('grades against a thickened glyph, to match the even pen', async () => {
        renderBoard({ character: '水' })
        await drawStroke(100, square())
        await press('check')
        const grading = lastPen()
        expect(grading.strokeText).toHaveBeenCalledWith('水', 25, 21.5)
        expect(grading.lineWidth).toBe(1)
      })
    })

    it('grades a Latin letter against its glyph as it is', async () => {
      renderBoard()
      await drawStroke(100)
      await press('check')
      expect(lastPen().strokeText).not.toHaveBeenCalled()
      expect(pens[0].strokeRect).not.toHaveBeenCalled()
    })

    // Off the page, such as during a visit to the settings, the board measures 0 × 0.
    it('keeps the ink in place after a visit to another screen', async () => {
      renderBoard()
      await drawStroke(90)
      await press('leave')
      await resizeTo(0, 0)
      await resizeTo(200, 100)
      await press('come back')
      expect(drawPen().moveTo.mock.calls.at(-1)).toEqual([90, 90])
    })

    it('can still undo and check the ink it kept', async () => {
      renderBoard()
      await drawStroke(100)
      await resizeTo(400, 200)
      await press('check')
      expect(events.score).toHaveBeenCalledTimes(1)
      await press('undo')
      expect(events.undone.mock.calls).toEqual([[0]])
    })
  })
})
