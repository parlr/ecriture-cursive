const DEFAULT_DISPLAY = 'fonts/MarelleLIGNES-Regular.woff2'
const DEFAULT_MASK = 'fonts/Marelle-Regular.woff2'

/**
 * The display font is what the child sees; the mask font is what the tracing is graded against.
 * Marelle LIGNES draws ruling lines inside each glyph, so grading uses plain Marelle,
 * whose letters sit exactly on the same outlines.
 */
export function modelFontUrls(font, baseUrl) {
  if (font.source === 'default') {
    return { display: baseUrl + DEFAULT_DISPLAY, mask: baseUrl + DEFAULT_MASK }
  }
  return { display: font.url, mask: font.url }
}
