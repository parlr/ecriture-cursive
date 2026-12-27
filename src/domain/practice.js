import { DEFAULT_THRESHOLD, toRatio } from './threshold.js'

/** `traced`: the child has drawn on the current character, even if the ink is gone since. */
const FRESH_START = { attempt: 1, status: 'tracing', score: null, traced: false }

export function createPractice(queue) {
  return { queue, index: 0, ...FRESH_START }
}

export const currentCharacter = (p) => p.queue[p.index]

export function submitScore(p, score, threshold = toRatio(DEFAULT_THRESHOLD)) {
  if (p.status === 'success') return { practice: p, result: null }
  if (score < threshold) return { practice: { ...p, score, status: 'failed' }, result: null }
  return {
    practice: { ...p, score, status: 'success' },
    result: { firstTry: p.attempt === 1 },
  }
}

export function retry(p) {
  if (p.status === 'success') return { ...p, score: null }
  return { ...p, attempt: p.attempt + 1, status: 'tracing', score: null }
}

/** A new stroke after a failed check allows another check, in the same attempt. */
export function addStroke(p) {
  if (p.status === 'success') return p
  return { ...p, status: 'tracing', score: null, traced: true }
}

export function nextCharacter(p) {
  return { ...p, index: (p.index + 1) % p.queue.length, ...FRESH_START }
}

/** A character skipped without drawing on it gives no result, so it does not count in the score. */
export function skip(p) {
  return { practice: nextCharacter(p), result: p.traced ? { firstTry: false } : null }
}

/** Goes straight to the character at `index`, as a fresh first attempt. */
export function jumpTo(p, index) {
  if (index < 0 || index >= p.queue.length) return p
  return { ...p, index, ...FRESH_START }
}

/** Undoing a stroke after a failed check allows another check while some ink is left, in the same attempt. */
export function undoStroke(p, inkLeft) {
  if (p.status !== 'failed' || !inkLeft) return p
  return { ...p, status: 'tracing', score: null }
}
