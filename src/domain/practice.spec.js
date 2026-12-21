import { describe, expect, it } from 'vitest'
import { createPractice, currentCharacter, nextCharacter, retry, skip, submitScore } from './practice.js'

describe('practice', () => {
  const start = () => createPractice(['a', 'b'])

  it('starts on the first character, first attempt', () => {
    const p = start()
    expect(currentCharacter(p)).toBe('a')
    expect(p).toMatchObject({ index: 0, attempt: 1, status: 'tracing', score: null })
  })

  it('keeps tracing below 80 %', () => {
    const { practice, result } = submitScore(start(), 0.79)
    expect(practice.status).toBe('tracing')
    expect(practice.score).toBe(0.79)
    expect(result).toBeNull()
  })

  it('succeeds at 80 % and reports a first-try success', () => {
    const { practice, result } = submitScore(start(), 0.8)
    expect(practice.status).toBe('success')
    expect(result).toEqual({ firstTry: true })
  })

  it('reports a later success after a retry', () => {
    const { result } = submitScore(retry(start()), 0.9)
    expect(result).toEqual({ firstTry: false })
  })

  it('ignores scores once the character succeeded', () => {
    const done = submitScore(start(), 0.9).practice
    expect(submitScore(done, 0.95).result).toBeNull()
  })

  it('moves to the next character, first attempt', () => {
    const p = nextCharacter(retry(start()))
    expect(currentCharacter(p)).toBe('b')
    expect(p.attempt).toBe(1)
  })

  it('starts the queue again after the last character', () => {
    const p = nextCharacter(nextCharacter(start()))
    expect(currentCharacter(p)).toBe('a')
  })

  it('skips a character and reports it as missed', () => {
    const { practice, result } = skip(start())
    expect(currentCharacter(practice)).toBe('b')
    expect(result).toEqual({ firstTry: false })
  })
})
