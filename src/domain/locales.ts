export type LocaleCode = 'fr' | 'en'

export interface Locale {
  code: LocaleCode
  flag: string
  name: string
}

export const LOCALES: Locale[] = [
  { code: 'fr', flag: '🇫🇷', name: 'Français' },
  { code: 'en', flag: '🇬🇧', name: 'English' },
]

const DEFAULT_LOCALE: LocaleCode = 'fr'
const isSupported = (code?: string | null): code is LocaleCode => LOCALES.some((l) => l.code === code)

/** The chosen locale wins, then the browser language, then French. */
export function resolveLocale(chosen: string | null, browserLanguage?: string): LocaleCode {
  if (isSupported(chosen)) return chosen
  const browser = browserLanguage?.split('-')[0]
  return isSupported(browser) ? browser : DEFAULT_LOCALE
}
