export function successRate({ firstTry, total }) {
  return total === 0 ? 0 : firstTry / total
}

export function rankUsers(users) {
  return [...users].sort((a, b) => successRate(b) - successRate(a) || b.total - a.total)
}
