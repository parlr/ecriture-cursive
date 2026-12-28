export type Point = [x: number, y: number]

const STEPS_PER_SEGMENT = 24

function catmullRom([a, b, c, d]: Point[], t: number): Point {
  const axis = (i: 0 | 1) =>
    0.5 *
    (2 * b[i] +
      (c[i] - a[i]) * t +
      (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t ** 2 +
      (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t ** 3)
  return [axis(0), axis(1)]
}

/** A smooth curve through the points, returned as `count` points at even distances. */
export function evenCurve(points: Point[], count: number): Point[] {
  const dense = [points[0]]
  for (let i = 0; i < points.length - 1; i++) {
    const around = [points[i - 1] ?? points[i], points[i], points[i + 1], points[i + 2] ?? points[i + 1]]
    for (let s = 1; s <= STEPS_PER_SEGMENT; s++) dense.push(catmullRom(around, s / STEPS_PER_SEGMENT))
  }
  const travelled = [0]
  for (let i = 1; i < dense.length; i++) {
    travelled.push(travelled[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]))
  }
  return Array.from({ length: count }, (_, i) => {
    const target = (travelled[travelled.length - 1] * i) / (count - 1)
    return dense[travelled.findIndex((distance) => distance >= target - 1e-9)]
  })
}
