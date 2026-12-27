import { isSquareScript } from './scripts.ts'

/** A pen's thickness, and how far off the glyph it may go. */
export interface Pen {
  width: number
  tolerance: number
}

export interface GlyphMetrics {
  ascent: number
  descent: number
  width: number
}

/** Where and how big a glyph is drawn on a board, in pixels. */
export interface GlyphLayout {
  fontSize: number
  x: number
  baseline: number
  lineWidth: number
  tolerance: number
}

const FILL = 0.94
// Boards narrower than this, in px, are phones held upright.
const PHONE_WIDTH = 640

const LATIN_PEN = { width: 0.07, tolerance: 0.06 }
// Square glyphs pack many strokes close together. Measured on our sets with a simulated pen: the
// Latin tolerance gave 100 % to a drawing 0.05 em off, this one gives about 95 %.
const SQUARE_PEN = { width: 0.045, tolerance: 0.035 }

/** The child's pen for a character, in em: how thick it draws, and how far off the glyph it may go. */
export const penFor = (character: string): Pen => (isSquareScript(character) ? SQUARE_PEN : LATIN_PEN)

/**
 * Where and how big to draw the model glyph on a board, and how thick the pen is.
 * `metrics` are in em: ascent and descent of the tallest glyphs, and width of this glyph.
 * `pen` is in em too: see `penFor`.
 * One size for every glyph keeps the letters' proportions to each other.
 */
export function glyphLayout(
  width: number,
  height: number,
  { ascent, descent, width: glyphWidth }: GlyphMetrics,
  pen: Pen,
): GlyphLayout {
  const fontSize = Math.floor(
    Math.min((FILL * height) / (ascent + descent), (FILL * width) / glyphWidth),
  )
  return {
    fontSize,
    x: width / 2,
    baseline: Math.round((height - (ascent + descent) * fontSize) / 2 + ascent * fontSize),
    lineWidth: Math.round(fontSize * pen.width),
    tolerance: Math.round(fontSize * pen.tolerance),
  }
}

/**
 * Metrics, in em, of Chinese, Japanese and Korean glyphs: they all fill the same square,
 * which sits 0.12 em below the Latin baseline in Noto fonts.
 */
export const EM_SQUARE: GlyphMetrics = { ascent: 0.88, descent: 0.12, width: 1 }

/** The 田 practice grid behind a square glyph: its em square, in board pixels. */
export function practiceGrid({ fontSize, x, baseline }: Pick<GlyphLayout, 'fontSize' | 'x' | 'baseline'>) {
  return {
    left: Math.round(x - fontSize / 2),
    top: Math.round(baseline - EM_SQUARE.ascent * fontSize),
    size: fontSize,
  }
}

// Measured on our sets with a simulated even pen: an outline of 0.02 em forgives a child's
// small offsets best; a thicker one starts to accept drawings beside the glyph.
const SERIF_OUTLINE = 0.02

/**
 * Width of the outline added around the grading glyph. A square glyph in Noto Serif mixes thick
 * and thin strokes, while the child's pen is even, so its mask is thickened to match the pen.
 */
export function maskOutline(character: string, fontSize: number): number {
  return isSquareScript(character) ? Math.max(1, Math.round(fontSize * SERIF_OUTLINE)) : 0
}

/**
 * How many spaces to draw on each side of the model glyph. The display font rules its spaces too,
 * so they extend the writing lines: a little past the letter, or to both edges on a phone.
 */
export function sideSpaces(boardWidth: number, spaceWidth: number): number {
  if (boardWidth >= PHONE_WIDTH || !spaceWidth) return 1
  return Math.ceil(boardWidth / 2 / spaceWidth)
}

/** Turns RGBA pixels into a mask: 1 where a pixel is painted, 0 elsewhere. */
export function alphaMask(rgba: Uint8ClampedArray, threshold = 64): Uint8Array {
  const mask = new Uint8Array(rgba.length / 4)
  for (let i = 0; i < mask.length; i++) mask[i] = rgba[i * 4 + 3] >= threshold ? 1 : 0
  return mask
}
