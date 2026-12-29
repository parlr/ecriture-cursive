import type { Point } from './curve.ts'

export type Format = {
  /** The stage, in CSS pixels. With `scale`, it gives the size of the video. */
  stage: { width: number; height: number }
  scale: number
  /** Where the finger rests, away from the letter and the buttons. */
  rest: Point
  fileSuffix: string
}

export const FORMATS = {
  // 1920 × 1080: computers, YouTube.
  tablet: { stage: { width: 1600, height: 900 }, scale: 1.2, rest: [1180, 420], fileSuffix: '' },
  // 1080 × 1920: phones held upright, messages, stories.
  phone: { stage: { width: 540, height: 960 }, scale: 2, rest: [425, 230], fileSuffix: '-telephone' },
} satisfies Record<string, Format>

export type FormatName = keyof typeof FORMATS

export function formatName(name = 'tablet'): FormatName {
  if (name in FORMATS) return name as FormatName
  throw new Error(`Unknown format "${name}": use ${Object.keys(FORMATS).join(' or ')}`)
}
