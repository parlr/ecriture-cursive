import type { LocaleCode } from './locales.ts'

const ELIDES = /^[aeiouyhàâäéèêëîïôöùûü]/i

/** "of <name>" as the locale's message expects it: "d’Ulysse", "de Léa" in French, the bare name otherwise. */
export function possessive(name: string, locale: LocaleCode): string {
  if (locale !== 'fr') return name
  return ELIDES.test(name) ? `d’${name}` : `de ${name}`
}
