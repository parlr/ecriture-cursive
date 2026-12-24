import { scriptOf } from './scripts.js'

const DEFAULT_DISPLAY = 'fonts/MarelleLIGNES-Regular.woff2'
const DEFAULT_MASK = 'fonts/Marelle-Regular.woff2'
// Noto Serif cut down to our sets by scripts/build-cjk-fonts.sh, so each file stays small.
const NOTO_SERIF = {
  han: 'fonts/NotoSerifTC-subset.woff2',
  kana: 'fonts/NotoSerifJP-subset.woff2',
  hangul: 'fonts/NotoSerifKR-subset.woff2',
}

/**
 * The display font is what the child sees; the mask font is what the tracing is graded against.
 * Marelle LIGNES draws ruling lines inside each glyph, so grading uses plain Marelle,
 * whose letters sit exactly on the same outlines. Marelle has no Chinese, Japanese or Korean
 * glyphs: those draw in Noto Serif, for both display and grading. A custom font still comes
 * first, with Noto Serif as `fallback` for the glyphs it lacks.
 */
export function modelFontUrls(font, baseUrl, character = '') {
  const noto = NOTO_SERIF[scriptOf(character)]
  if (font.source === 'default') {
    if (noto) return { display: baseUrl + noto, mask: baseUrl + noto }
    return { display: baseUrl + DEFAULT_DISPLAY, mask: baseUrl + DEFAULT_MASK }
  }
  const custom = { display: font.url, mask: font.url }
  return noto ? { ...custom, fallback: baseUrl + noto } : custom
}
