import { describe, expect, it } from 'vitest'
import { DEFAULT_THRESHOLD, MAX_THRESHOLD, MIN_THRESHOLD, clampThreshold, toRatio } from './threshold.js'

describe('threshold', () => {
  it('defaults to 95 % and ranges from 80 % to 99 %', () => {
    expect([MIN_THRESHOLD, DEFAULT_THRESHOLD, MAX_THRESHOLD]).toEqual([80, 95, 99])
  })

  it('keeps a whole percent inside the range', () => {
    expect(clampThreshold(87)).toBe(87)
    expect(clampThreshold(50)).toBe(80)
    expect(clampThreshold(100)).toBe(99)
    expect(clampThreshold('90.6')).toBe(91)
  })

  it('falls back to the default for a value that is not a number', () => {
    expect(clampThreshold('abc')).toBe(95)
  })

  it('turns a percent into a ratio', () => {
    expect(toRatio(95)).toBe(0.95)
  })
})
