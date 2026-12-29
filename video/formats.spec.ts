import { describe, expect, it } from 'vitest'
import { FORMATS, formatName } from './formats.ts'

describe('formats', () => {
  it('films the tablet by default', () => {
    expect(formatName()).toBe('tablet')
  })

  it('refuses an unknown format and lists the known ones', () => {
    expect(() => formatName('watch')).toThrow('Unknown format "watch": use tablet or phone')
  })

  it.each([
    ['tablet', 1920, 1080],
    ['phone', 1080, 1920],
  ] as const)('gives the %s video a size of %i × %i', (name, width, height) => {
    const { stage, scale } = FORMATS[name]
    expect([stage.width * scale, stage.height * scale]).toEqual([width, height])
  })
})
