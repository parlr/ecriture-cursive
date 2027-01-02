export const MIN_THRESHOLD = 80
export const DEFAULT_THRESHOLD = 95
export const MAX_THRESHOLD = 99

/** Keeps a success threshold, in whole percent, between MIN_THRESHOLD and MAX_THRESHOLD. */
export function clampThreshold(percent: number): number {
  return Math.min(MAX_THRESHOLD, Math.max(MIN_THRESHOLD, Math.round(percent)))
}

export const toRatio = (percent: number) => percent / 100
