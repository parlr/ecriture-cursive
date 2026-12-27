import { describe, expect, it } from 'vitest'
import { compareMasks } from './similarity.ts'
import { MIN_THRESHOLD, toRatio } from './threshold.ts'

const W = 40
const H = 40

function mask(paint: (x: number, y: number) => boolean) {
  const m = new Uint8Array(W * H)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (paint(x, y)) m[y * W + x] = 1
  return m
}

const verticalBar = (x0: number, x1: number) => mask((x) => x >= x0 && x < x1)
const options = { width: W, height: H, tolerance: 2 }
const LOWEST_PASS = toRatio(MIN_THRESHOLD)

describe('compareMasks', () => {
  it('gives 1 when the drawing matches the model', () => {
    expect(compareMasks(verticalBar(10, 14), verticalBar(10, 14), options)).toBe(1)
  })

  it('forgives a small shift within the tolerance', () => {
    expect(compareMasks(verticalBar(10, 14), verticalBar(11, 15), options)).toBe(1)
  })

  it('gives 0 when the drawing misses the model', () => {
    expect(compareMasks(verticalBar(5, 9), verticalBar(30, 34), options)).toBe(0)
  })

  it('gives 0 for an empty drawing', () => {
    expect(compareMasks(verticalBar(5, 9), new Uint8Array(W * H), options)).toBe(0)
  })

  it('stays under the lowest threshold when only half the model is traced', () => {
    const model = verticalBar(10, 14)
    const half = mask((x, y) => x >= 10 && x < 14 && y < H / 2)
    expect(compareMasks(model, half, options)).toBeLessThan(LOWEST_PASS)
  })

  it('stays under the lowest threshold when the child scribbles everywhere', () => {
    const everywhere = mask(() => true)
    expect(compareMasks(verticalBar(10, 14), everywhere, options)).toBeLessThan(LOWEST_PASS)
  })
})
