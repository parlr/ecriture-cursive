import { HSK_ELEMENTARY_HANZI } from './hanzi.js'

/** Each set keeps its teaching order: alphabet, gojūon table, HSK list, jamo dictionary order. */
export const CHARACTER_GROUPS = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  digits: '0123456789',
  chinese: HSK_ELEMENTARY_HANZI,
  hiragana: 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん',
  katakana: 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン',
  hangul: 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ',
}

/** The Latin sets the app is made for, then the scripts kids can try. */
export const PRIMARY_GROUPS = ['uppercase', 'lowercase', 'digits']
export const SECONDARY_GROUPS = ['chinese', 'hiragana', 'katakana', 'hangul']

export const DEFAULT_CHARACTERS =
  CHARACTER_GROUPS.uppercase + CHARACTER_GROUPS.lowercase + CHARACTER_GROUPS.digits

export function parseCharacters(text) {
  const graphemes = [...new Intl.Segmenter().segment(text.normalize('NFC'))].map((s) => s.segment)
  return [...new Set(graphemes.filter((c) => c.trim() !== ''))]
}

export function hasGroup(text, group) {
  const present = new Set(parseCharacters(text))
  return [...CHARACTER_GROUPS[group]].every((c) => present.has(c))
}

export function toggleGroup(text, group, enabled) {
  const groupChars = [...CHARACTER_GROUPS[group]]
  const kept = parseCharacters(text).filter((c) => !groupChars.includes(c))
  return (enabled ? [...kept, ...groupChars] : kept).join('')
}

export function orderCharacters(characters, order, random = Math.random) {
  const result = [...characters]
  if (order !== 'random') return result
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

/** The character as the prompt names it: uppercase letters are easier for children to recognise. */
export const promptLetter = (character) => character.toLocaleUpperCase('fr')
