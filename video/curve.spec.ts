import { describe, expect, it } from 'vitest'
import { evenCurve, type Point } from './curve.ts'

const corners: Point[] = [[0, 0], [1, 5], [6, 6], [7, 0]]

describe('evenCurve', () => {
  it('starts and ends on the first and last points', () => {
    const curve = evenCurve(corners, 30)
    expect(curve).toHaveLength(30)
    expect(curve[0]).toEqual([0, 0])
    expect(curve[29][0]).toBeCloseTo(7)
    expect(curve[29][1]).toBeCloseTo(0)
  })

  it('moves at a steady speed', () => {
    const curve = evenCurve(corners, 30)
    const gaps = curve.slice(1).map(([x, y], i) => Math.hypot(x - curve[i][0], y - curve[i][1]))
    expect(Math.max(...gaps)).toBeLessThan(2.5 * Math.min(...gaps))
  })
})
