import { describe, expect, it } from 'vitest'
import { alphaMask, glyphLayout, sideSpaces } from './glyph.js'

describe('glyphLayout', () => {
  // Font metrics in em: the tallest and deepest glyphs of the set, and the current glyph's width.
  const metrics = { ascent: 1.5, descent: 0.5, width: 1 }

  it('fits the tallest glyph in a tall board', () => {
    const layout = glyphLayout(400, 200, metrics)
    expect(layout.fontSize).toBe(94)
    expect(layout.baseline).toBe(147)
    expect(layout.x).toBe(200)
  })

  it('fits a wide glyph in a narrow board', () => {
    expect(glyphLayout(100, 1000, metrics).fontSize).toBe(94)
  })

  it('scales the pen and the tolerance with the glyph', () => {
    const { lineWidth, tolerance } = glyphLayout(400, 400, metrics)
    expect(lineWidth).toBe(13)
    expect(tolerance).toBe(11)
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
