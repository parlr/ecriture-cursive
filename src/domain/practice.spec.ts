import { describe, expect, it } from 'vitest'
import { addStroke, createPractice, currentCharacter, jumpTo, nextCharacter, retry, skip, submitScore, undoStroke } from './practice.ts'

describe('practice', () => {
  const start = () => createPractice(['a', 'b'])

  it('starts on the first character, first attempt', () => {
    const p = start()
    expect(currentCharacter(p)).toBe('a')
    expect(p).toMatchObject({ index: 0, attempt: 1, status: 'tracing', score: null })
  })

  it('fails a check below the default 95 % threshold', () => {
    const { practice, result } = submitScore(start(), 0.94)
    expect(practice.status).toBe('failed')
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
    expect(submitScore(start(), 0.79, 0.8).practice.status).toBe('failed')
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

})

describe('skip', () => {
  const start = () => createPractice(['a', 'b', 'c'])

  it('moves on without a result when nothing was drawn', () => {
    const { practice, result } = skip(start())
    expect(currentCharacter(practice)).toBe('b')
    expect(result).toBeNull()
  })

  it('reports a character that was drawn as missed', () => {
    const { practice, result } = skip(addStroke(start()))
    expect(currentCharacter(practice)).toBe('b')
    expect(result).toEqual({ firstTry: false })
  })

  it('still reports it as missed once the drawing was cleared', () => {
    expect(skip(retry(addStroke(start()))).result).toEqual({ firstTry: false })
  })

  it('has no result after clearing a board that was already blank', () => {
    expect(skip(retry(start())).result).toBeNull()
  })

  it('forgets the drawing of the previous character', () => {
    const drawn = addStroke(start())
    expect(skip(nextCharacter(drawn)).result).toBeNull()
    expect(skip(jumpTo(drawn, 2)).result).toBeNull()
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

describe('after a failed check', () => {
  const failed = () => submitScore(createPractice(['a']), 0.5).practice

  it('a new stroke allows another check, in the same attempt', () => {
    expect(addStroke(failed())).toMatchObject({ status: 'tracing', attempt: 1, score: null })
  })

  it('clearing starts a new attempt', () => {
    expect(retry(failed())).toMatchObject({ status: 'tracing', attempt: 2, score: null })
  })

  it('a stroke changes nothing once the character succeeded', () => {
    const done = submitScore(createPractice(['a']), 0.99).practice
    expect(addStroke(done)).toBe(done)
  })

  it('undoing a stroke allows another check while some ink is left, in the same attempt', () => {
    expect(undoStroke(failed(), true)).toMatchObject({ status: 'tracing', attempt: 1, score: null })
  })

  it('undoing the last stroke leaves the failed check as it is', () => {
    const p = failed()
    expect(undoStroke(p, false)).toBe(p)
  })
})

describe('undoing a stroke', () => {
  it('changes nothing while tracing', () => {
    const p = createPractice(['a'])
    expect(undoStroke(p, true)).toBe(p)
  })
})
