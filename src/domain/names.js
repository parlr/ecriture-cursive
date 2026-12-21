const ELIDES = /^[aeiouyhàâäéèêëîïôöùûü]/i

/** "of <name>" as the locale's message expects it: "d’Ulysse", "de Léa" in French, the bare name otherwise. */
export function possessive(name, locale) {
  if (locale !== 'fr') return name
  return ELIDES.test(name) ? `d’${name}` : `de ${name}`
}
