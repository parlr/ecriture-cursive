import { describe, expect, it } from 'vitest'
import {
  CHARACTER_GROUPS,
  DEFAULT_CHARACTERS,
  PRIMARY_GROUPS,
  SECONDARY_GROUPS,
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

describe('CHARACTER_GROUPS', () => {
  it('holds the 46 basic hiragana in gojūon order', () => {
    expect([...CHARACTER_GROUPS.hiragana]).toHaveLength(46)
    expect(CHARACTER_GROUPS.hiragana.startsWith('あいうえおかきくけこ')).toBe(true)
    expect(CHARACTER_GROUPS.hiragana.endsWith('らりるれろわをん')).toBe(true)
  })

  it('holds the 46 basic katakana in gojūon order', () => {
    expect([...CHARACTER_GROUPS.katakana]).toHaveLength(46)
    expect(CHARACTER_GROUPS.katakana.startsWith('アイウエオカキクケコ')).toBe(true)
    expect(CHARACTER_GROUPS.katakana.endsWith('ラリルレロワヲン')).toBe(true)
  })

  it('holds the 24 basic hangul jamo, consonants then vowels', () => {
    expect(CHARACTER_GROUPS.hangul).toBe('ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ')
  })

  it('holds 300 distinct traditional hanzi from the HSK 3.0 elementary handwriting list', () => {
    const hanzi = [...CHARACTER_GROUPS.chinese]
    expect(new Set(hanzi).size).toBe(300)
    expect(hanzi).toContain('愛')
    expect(hanzi).not.toContain('爱')
  })

  it('splits the groups into Latin ones and secondary scripts', () => {
    expect(PRIMARY_GROUPS).toEqual(['uppercase', 'lowercase', 'digits'])
    expect(SECONDARY_GROUPS).toEqual(['chinese', 'hiragana', 'katakana', 'hangul'])
    expect(Object.keys(CHARACTER_GROUPS)).toEqual([...PRIMARY_GROUPS, ...SECONDARY_GROUPS])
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

  it('adds and removes a script in its teaching order', () => {
    const withKana = toggleGroup('a', 'hiragana', true)
    expect(withKana).toBe(`a${CHARACTER_GROUPS.hiragana}`)
    expect(toggleGroup(withKana, 'hiragana', false)).toBe('a')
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

  it('keeps scripts without case as they are', () => {
    expect(promptLetter('水')).toBe('水')
    expect(promptLetter('あ')).toBe('あ')
  })

  it('keeps digits and uppercase letters as they are', () => {
    expect(promptLetter('7')).toBe('7')
    expect(promptLetter('B')).toBe('B')
  })
})
