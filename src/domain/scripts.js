const SCRIPTS = [
  ['han', /\p{Script=Han}/u],
  ['kana', /[\p{Script=Hiragana}\p{Script=Katakana}]/u],
  ['hangul', /\p{Script=Hangul}/u],
]

/** The writing system of a character: han, kana, hangul, or latin for everything else. */
export function scriptOf(character) {
  return SCRIPTS.find(([, pattern]) => pattern.test(character))?.[0] ?? 'latin'
}

/** Chinese, Japanese and Korean characters fill a square, unlike Latin letters. */
export const isSquareScript = (character) => scriptOf(character) !== 'latin'
