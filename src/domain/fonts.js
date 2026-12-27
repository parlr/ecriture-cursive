import marelle from '@/assets/fonts/Marelle-Regular.woff2?inline'
import marelleLignes from '@/assets/fonts/MarelleLIGNES-Regular.woff2?inline'
import kana from '@/assets/fonts/NotoSerifJP-subset.woff2?inline'
import hangul from '@/assets/fonts/NotoSerifKR-subset.woff2?inline'
import han from '@/assets/fonts/NotoSerifTC-subset.woff2?inline'
import { scriptOf } from './scripts.js'

/**
 * The app's own fonts, embedded in its code as data URLs: they need no download of their own,
 * so they work as soon as the app does. Noto Serif is cut down to our sets by
 * scripts/build-cjk-fonts.sh, so each file stays small.
 */
export const FONT_FILES = { marelleLignes, marelle, han, kana, hangul }

const NOTO_SERIF = { han, kana, hangul }

/**
 * The display font is what the child sees; the mask font is what the tracing is graded against.
 * Marelle LIGNES draws ruling lines inside each glyph, so grading uses plain Marelle,
 * whose letters sit exactly on the same outlines. Marelle has no Chinese, Japanese or Korean
 * glyphs: those draw in Noto Serif, for both display and grading.
 *
 * A custom font comes first, from its own address. `missing` completes it with Noto Serif for the
 * glyphs it lacks; the browser completes it for Latin letters. `backup` replaces it when it does
 * not load.
 */
export function modelFontUrls(font, character = '') {
  const noto = NOTO_SERIF[scriptOf(character)]
  const own = noto ? { display: noto, mask: noto } : { display: marelleLignes, mask: marelle }
  if (font.source === 'default') return own
  return { display: font.url, mask: font.url, ...(noto && { missing: noto }), backup: own }
}
