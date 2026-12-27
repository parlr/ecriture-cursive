export const MIN_THRESHOLD = 80
export const DEFAULT_THRESHOLD = 95
export const MAX_THRESHOLD = 99

/** Keeps a success threshold, in whole percent, between MIN_THRESHOLD and MAX_THRESHOLD. */
export function clampThreshold(percent: number | string): number {
  const value = Math.round(Number(percent))
  if (Number.isNaN(value)) return DEFAULT_THRESHOLD
  return Math.min(MAX_THRESHOLD, Math.max(MIN_THRESHOLD, value))
}

export const toRatio = (percent: number) => percent / 100
