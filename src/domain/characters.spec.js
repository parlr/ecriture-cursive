import { describe, expect, it } from 'vitest'
import {
  CHARACTER_GROUPS,
  DEFAULT_CHARACTERS,
  hasGroup,
  orderCharacters,
  parseCharacters,
  toggleGroup,
} from './characters.js'
import { promptLetter } from './characters.js'

describe('DEFAULT_CHARACTERS', () => {
  it('holds uppercase, lowercase and digits', () => {
    expect(DEFAULT_CHARACTERS).toBe(
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',
    )
  })
})

describe('parseCharacters', () => {
  it('splits text into unique characters and drops whitespace', () => {
    expect(parseCharacters('a b\nAa 1')).toEqual(['a', 'b', 'A', '1'])
  })

  it('keeps accented characters whole', () => {
    expect(parseCharacters('éàç')).toEqual(['é', 'à', 'ç'])
  })
})

describe('hasGroup', () => {
  it('is true when every character of the group is present', () => {
    expect(hasGroup(DEFAULT_CHARACTERS, 'digits')).toBe(true)
  })

  it('is false when one character of the group is missing', () => {
    expect(hasGroup('012345678', 'digits')).toBe(false)
  })
})

describe('toggleGroup', () => {
  it('removes a group', () => {
    expect(toggleGroup('ab01', 'digits', false)).toBe('ab')
  })

  it('appends the missing characters of a group', () => {
    expect(toggleGroup('é0', 'digits', true)).toBe(`é${CHARACTER_GROUPS.digits}`)
  })
})

describe('orderCharacters', () => {
  it('keeps the given order in alphabetical mode', () => {
    expect(orderCharacters(['b', 'a', 'c'], 'alphabetical')).toEqual(['b', 'a', 'c'])
  })

  it('shuffles with the given random source in random mode', () => {
    const alwaysZero = () => 0
    expect(orderCharacters(['a', 'b', 'c'], 'random', alwaysZero)).toEqual(['b', 'c', 'a'])
  })

  it('does not change its input', () => {
    const input = ['a', 'b', 'c']
    orderCharacters(input, 'random', () => 0)
    expect(input).toEqual(['a', 'b', 'c'])
  })
})

describe('promptLetter', () => {
  it('names a letter in uppercase, easier to recognise', () => {
    expect(promptLetter('a')).toBe('A')
    expect(promptLetter('é')).toBe('É')
  })

  it('keeps digits and uppercase letters as they are', () => {
    expect(promptLetter('7')).toBe('7')
    expect(promptLetter('B')).toBe('B')
  })
})
