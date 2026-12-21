// Theme colors a child can pick. Each keeps white text readable (WCAG AA).
export const THEME_COLORS = ['#3b2fc9', '#0f62a8', '#0e7c86', '#2e7d32', '#b45309', '#be185d', '#7e22ce', '#334155']
export const DEFAULT_COLOR = THEME_COLORS[0]

export const isThemeColor = (color) => THEME_COLORS.includes(color)

const channel = (value) => {
  const c = value / 255
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

/** Contrast ratio between a #rrggbb color and white. */
export function contrastWithWhite(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => channel(parseInt(hex.slice(i, i + 2), 16)))
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b
  return 1.05 / (luminance + 0.05)
}
