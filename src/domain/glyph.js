const FILL = 0.94
// Boards narrower than this, in px, are phones held upright.
const PHONE_WIDTH = 640

/**
 * Where and how big to draw the model glyph on a board, and how thick the pen is.
 * `metrics` are in em: ascent and descent of the tallest glyphs, and width of this glyph.
 * One size for every glyph keeps the letters' proportions to each other.
 */
export function glyphLayout(width, height, { ascent, descent, width: glyphWidth }) {
  const fontSize = Math.floor(
    Math.min((FILL * height) / (ascent + descent), (FILL * width) / glyphWidth),
  )
  return {
    fontSize,
    x: width / 2,
    baseline: Math.round((height - (ascent + descent) * fontSize) / 2 + ascent * fontSize),
    lineWidth: Math.round(fontSize * 0.07),
    tolerance: Math.round(fontSize * 0.06),
  }
}

/**
 * How many spaces to draw on each side of the model glyph. The display font rules its spaces too,
 * so they extend the writing lines: a little past the letter, or to both edges on a phone.
 */
export function sideSpaces(boardWidth, spaceWidth) {
  if (boardWidth >= PHONE_WIDTH || !spaceWidth) return 1
  return Math.ceil(boardWidth / 2 / spaceWidth)
}

/** Turns RGBA pixels into a mask: 1 where a pixel is painted, 0 elsewhere. */
export function alphaMask(rgba, threshold = 64) {
  const mask = new Uint8Array(rgba.length / 4)
  for (let i = 0; i < mask.length; i++) mask[i] = rgba[i * 4 + 3] >= threshold ? 1 : 0
  return mask
}
