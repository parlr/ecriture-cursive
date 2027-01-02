import { HSK_ELEMENTARY_HANZI } from './hanzi.ts'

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

export type CharacterGroup = keyof typeof CHARACTER_GROUPS
export type CharacterOrder = 'alphabetical' | 'random'

/** The Latin sets the app is made for, then the scripts kids can try. */
export const PRIMARY_GROUPS: CharacterGroup[] = ['uppercase', 'lowercase', 'digits']
export const SECONDARY_GROUPS: CharacterGroup[] = ['chinese', 'hiragana', 'katakana', 'hangul']

export const DEFAULT_CHARACTERS =
  CHARACTER_GROUPS.uppercase + CHARACTER_GROUPS.lowercase + CHARACTER_GROUPS.digits

export function parseCharacters(text: string): string[] {
  const graphemes = [...new Intl.Segmenter().segment(text.normalize('NFC'))].map((s) => s.segment)
  return [...new Set(graphemes.filter((c) => c.trim() !== ''))]
}

export function hasGroup(text: string, group: CharacterGroup): boolean {
  const present = new Set(parseCharacters(text))
  return [...CHARACTER_GROUPS[group]].every((c) => present.has(c))
}

export function toggleGroup(text: string, group: CharacterGroup, enabled: boolean): string {
  const groupChars = [...CHARACTER_GROUPS[group]]
  const kept = parseCharacters(text).filter((c) => !groupChars.includes(c))
  return (enabled ? [...kept, ...groupChars] : kept).join('')
}

export function orderCharacters(characters: string[], order: CharacterOrder, random = Math.random): string[] {
  const result = [...characters]
  if (order !== 'random') return result
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

/** The character as the prompt names it: uppercase letters are easier for children to recognise. */
export const promptLetter = (character: string) => character.toLocaleUpperCase('fr')
