export const LOCALES = [
  { code: 'fr', flag: '🇫🇷', name: 'Français' },
  { code: 'en', flag: '🇬🇧', name: 'English' },
]

const DEFAULT_LOCALE = 'fr'
const isSupported = (code) => LOCALES.some((l) => l.code === code)

/** The chosen locale wins, then the browser language, then French. */
export function resolveLocale(chosen, browserLanguage) {
  if (isSupported(chosen)) return chosen
  const browser = browserLanguage?.split('-')[0]
  return isSupported(browser) ? browser : DEFAULT_LOCALE
}
