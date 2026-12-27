import type { Score } from './users.ts'

export function successRate({ firstTry, total }: Score): number {
  return total === 0 ? 0 : firstTry / total
}

export function rankUsers<T extends Score>(users: T[]): T[] {
  return [...users].sort((a, b) => successRate(b) - successRate(a) || b.total - a.total)
}
