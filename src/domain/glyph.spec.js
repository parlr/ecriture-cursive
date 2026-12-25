import { describe, expect, it } from 'vitest'
import { EM_SQUARE, alphaMask, glyphLayout, maskOutline, penFor, practiceGrid, sideSpaces } from './glyph.js'

describe('glyphLayout', () => {
  // Font metrics in em: the tallest and deepest glyphs of the set, and the current glyph's width.
  const metrics = { ascent: 1.5, descent: 0.5, width: 1 }

  it('fits the tallest glyph in a tall board', () => {
    const layout = glyphLayout(400, 200, metrics, penFor('a'))
    expect(layout.fontSize).toBe(94)
    expect(layout.baseline).toBe(147)
    expect(layout.x).toBe(200)
  })

  it('fits a wide glyph in a narrow board', () => {
    expect(glyphLayout(100, 1000, metrics, penFor('a')).fontSize).toBe(94)
  })

  it('scales the pen and the tolerance with the glyph', () => {
    const { lineWidth, tolerance } = glyphLayout(400, 400, metrics, { width: 0.07, tolerance: 0.06 })
    expect(lineWidth).toBe(13)
    expect(tolerance).toBe(11)
  })
})

describe('penFor', () => {
  it.each(['水', 'あ', 'ア', 'ㄱ'])('gives %s a narrower and stricter pen than a Latin letter', (character) => {
    const latin = penFor('a')
    const square = penFor(character)
    expect(square.width).toBeLessThan(latin.width)
    expect(square.tolerance).toBeLessThan(latin.tolerance)
  })

  it('keeps the Latin pen as it was', () => {
    expect(penFor('a')).toEqual({ width: 0.07, tolerance: 0.06 })
  })
})

describe('sideSpaces', () => {
  it('puts one space on each side of the letter on a tablet', () => {
    expect(sideSpaces(1000, 80)).toBe(1)
  })

  it('puts enough spaces to reach both edges on a phone, even beside a thin letter', () => {
    expect(sideSpaces(350, 80)).toBe(3)
    expect(sideSpaces(350, 20)).toBe(9)
  })

  it('keeps one space when the font gives spaces no width', () => {
    expect(sideSpaces(350, 0)).toBe(1)
  })
})

describe('alphaMask', () => {
  it('marks pixels whose alpha passes the threshold', () => {
    const rgba = new Uint8ClampedArray([0, 0, 0, 0, 0, 0, 0, 200, 0, 0, 0, 20])
    expect([...alphaMask(rgba)]).toEqual([0, 1, 0])
  })
})

describe('EM_SQUARE', () => {
  it('sizes Chinese, Japanese and Korean glyphs on their square em box', () => {
    const layout = glyphLayout(400, 200, EM_SQUARE, penFor('水'))
    expect(layout.fontSize).toBe(188)
    expect(layout.baseline).toBe(171)
  })
})

describe('practiceGrid', () => {
  it('frames the em square of the glyph, centred on it', () => {
    const layout = { fontSize: 100, x: 200, baseline: 150 }
    expect(practiceGrid(layout)).toEqual({ left: 150, top: 62, size: 100 })
  })
})

describe('maskOutline', () => {
  it('thickens a square glyph so its thin serif strokes match the pen', () => {
    expect(maskOutline('水', 100)).toBe(2)
  })

  it('keeps at least one pixel of outline on a small grading canvas', () => {
    expect(maskOutline('あ', 20)).toBe(1)
  })

  it('leaves Latin glyphs as they are', () => {
    expect(maskOutline('a', 100)).toBe(0)
  })
})
