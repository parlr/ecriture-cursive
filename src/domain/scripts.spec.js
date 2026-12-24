import { describe, expect, it } from 'vitest'
import { isSquareScript, scriptOf } from './scripts.js'

describe('scriptOf', () => {
  it('finds hanzi', () => {
    expect(scriptOf('愛')).toBe('han')
  })

  it('finds hiragana and katakana', () => {
    expect(scriptOf('あ')).toBe('kana')
    expect(scriptOf('ア')).toBe('kana')
  })

  it('finds hangul jamo and syllables', () => {
    expect(scriptOf('ㄱ')).toBe('hangul')
    expect(scriptOf('가')).toBe('hangul')
  })

  it('treats everything else as Latin', () => {
    expect(scriptOf('a')).toBe('latin')
    expect(scriptOf('É')).toBe('latin')
    expect(scriptOf('7')).toBe('latin')
  })
})

describe('isSquareScript', () => {
  it('is true for Chinese, Japanese and Korean characters only', () => {
    expect(isSquareScript('水')).toBe(true)
    expect(isSquareScript('ㅏ')).toBe(true)
    expect(isSquareScript('a')).toBe(false)
  })
})
