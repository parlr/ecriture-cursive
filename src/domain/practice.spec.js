import { describe, expect, it } from 'vitest'
import { createPractice, currentCharacter, jumpTo, nextCharacter, retry, skip, submitScore } from './practice.js'

describe('practice', () => {
  const start = () => createPractice(['a', 'b'])

  it('starts on the first character, first attempt', () => {
    const p = start()
    expect(currentCharacter(p)).toBe('a')
    expect(p).toMatchObject({ index: 0, attempt: 1, status: 'tracing', score: null })
  })

  it('keeps tracing below the default 95 % threshold', () => {
    const { practice, result } = submitScore(start(), 0.94)
    expect(practice.status).toBe('tracing')
    expect(practice.score).toBe(0.94)
    expect(result).toBeNull()
  })

  it('succeeds at 95 % by default and reports a first-try success', () => {
    const { practice, result } = submitScore(start(), 0.95)
    expect(practice.status).toBe('success')
    expect(result).toEqual({ firstTry: true })
  })

  it('succeeds at the threshold it is given', () => {
    expect(submitScore(start(), 0.8, 0.8).practice.status).toBe('success')
    expect(submitScore(start(), 0.79, 0.8).practice.status).toBe('tracing')
  })

  it('reports a later success after a retry', () => {
    const { result } = submitScore(retry(start()), 0.96)
    expect(result).toEqual({ firstTry: false })
  })

  it('ignores scores once the character succeeded', () => {
    const done = submitScore(start(), 0.96).practice
    expect(submitScore(done, 0.99).result).toBeNull()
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

describe('jumpTo', () => {
  it('goes to the chosen character, on a fresh first attempt', () => {
    const tried = retry(submitScore(createPractice(['a', 'b', 'c']), 0.5).practice)
    const p = jumpTo(tried, 2)
    expect(currentCharacter(p)).toBe('c')
    expect(p).toMatchObject({ index: 2, attempt: 1, status: 'tracing', score: null })
  })

  it('ignores an index outside the queue', () => {
    const p = createPractice(['a', 'b'])
    expect(jumpTo(p, 5)).toBe(p)
    expect(jumpTo(p, -1)).toBe(p)
  })
})
