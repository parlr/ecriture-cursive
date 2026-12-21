import { describe, expect, it } from 'vitest'
import { rankUsers, successRate } from './ranking.js'

describe('successRate', () => {
  it('is first-try successes over total', () => {
    expect(successRate({ firstTry: 3, total: 4 })).toBe(0.75)
  })

  it('is 0 without any character', () => {
    expect(successRate({ firstTry: 0, total: 0 })).toBe(0)
  })
})

describe('rankUsers', () => {
  it('sorts by success rate, then by total', () => {
    const users = [
      { name: 'Noé', firstTry: 3, total: 9 },
      { name: 'Ulysse', firstTry: 12, total: 15 },
      { name: 'Léa', firstTry: 8, total: 10 },
    ]
    expect(rankUsers(users).map((u) => u.name)).toEqual(['Ulysse', 'Léa', 'Noé'])
  })
})
