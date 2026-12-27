import { DEFAULT_THRESHOLD, toRatio } from './threshold.ts'

/** One lap through the characters, and how the current one is going. */
export interface Practice {
  queue: string[]
  index: number
  attempt: number
  status: 'tracing' | 'failed' | 'success'
  score: number | null
  /** The child has drawn on the current character, even if the ink is gone since. */
  traced: boolean
}

/** What counts in the child's score, once a character is over. */
export interface PracticeResult {
  firstTry: boolean
}

const FRESH_START: Omit<Practice, 'queue' | 'index'> = { attempt: 1, status: 'tracing', score: null, traced: false }

export function createPractice(queue: string[]): Practice {
  return { queue, index: 0, ...FRESH_START }
}

/** Undefined when there is no character to practise. */
export const currentCharacter = (p: Practice): string | undefined => p.queue[p.index]

export function submitScore(
  p: Practice,
  score: number,
  threshold = toRatio(DEFAULT_THRESHOLD),
): { practice: Practice; result: PracticeResult | null } {
  if (p.status === 'success') return { practice: p, result: null }
  if (score < threshold) return { practice: { ...p, score, status: 'failed' }, result: null }
  return {
    practice: { ...p, score, status: 'success' },
    result: { firstTry: p.attempt === 1 },
  }
}

export function retry(p: Practice): Practice {
  if (p.status === 'success') return { ...p, score: null }
  return { ...p, attempt: p.attempt + 1, status: 'tracing', score: null }
}

/** A new stroke after a failed check allows another check, in the same attempt. */
export function addStroke(p: Practice): Practice {
  if (p.status === 'success') return p
  return { ...p, status: 'tracing', score: null, traced: true }
}

export function nextCharacter(p: Practice): Practice {
  return { ...p, index: (p.index + 1) % p.queue.length, ...FRESH_START }
}

/** A character skipped without drawing on it gives no result, so it does not count in the score. */
export function skip(p: Practice): { practice: Practice; result: PracticeResult | null } {
  return { practice: nextCharacter(p), result: p.traced ? { firstTry: false } : null }
}

/** Goes straight to the character at `index`, as a fresh first attempt. */
export function jumpTo(p: Practice, index: number): Practice {
  if (index < 0 || index >= p.queue.length) return p
  return { ...p, index, ...FRESH_START }
}

/** Undoing a stroke after a failed check allows another check while some ink is left, in the same attempt. */
export function undoStroke(p: Practice, inkLeft: boolean): Practice {
  if (p.status !== 'failed' || !inkLeft) return p
  return { ...p, status: 'tracing', score: null }
}
