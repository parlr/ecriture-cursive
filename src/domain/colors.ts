// Theme colors a child can pick: bright, and each keeps white text readable (WCAG AA).
export const THEME_COLORS = ['#6236ff', '#2563eb', '#0f766e', '#15803d', '#c2410c', '#db2777', '#9333ea', '#dc2626'] as const
export type ThemeColor = (typeof THEME_COLORS)[number]
export const DEFAULT_COLOR: ThemeColor = THEME_COLORS[0]

// The duller colors offered before, mapped to their brighter replacement.
const FORMER_COLORS: Record<string, ThemeColor> = {
  '#3b2fc9': '#6236ff',
  '#0f62a8': '#2563eb',
  '#0e7c86': '#0f766e',
  '#2e7d32': '#15803d',
  '#b45309': '#c2410c',
  '#be185d': '#db2777',
  '#7e22ce': '#9333ea',
  '#334155': '#dc2626',
}

const isThemeColor = (color: string): color is ThemeColor => THEME_COLORS.some((c) => c === color)

/** A saved color as it shows today: a former color becomes its replacement. */
export const themeColor = (color: string): ThemeColor =>
  FORMER_COLORS[color] ?? (isThemeColor(color) ? color : DEFAULT_COLOR)

const channel = (value: number) => {
  const c = value / 255
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

/** Contrast ratio between a #rrggbb color and white. */
export function contrastWithWhite(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => channel(parseInt(hex.slice(i, i + 2), 16)))
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b
  return 1.05 / (luminance + 0.05)
}
