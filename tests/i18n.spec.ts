import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const read = (lang: string) => JSON.parse(readFileSync(`i18n/${lang}.json`, 'utf8'))
const keysOf = (lang: string) => Object.keys(read(lang)).filter((k) => k !== '@metadata').sort()

function keysUsedInSource(dir = 'src') {
  const keys = new Set<string>()
  for (const entry of readdirSync(dir, { withFileTypes: true, recursive: true })) {
    if (!entry.isFile() || !/\.(vue|js|ts)$/.test(entry.name) || entry.name.includes('.spec.')) continue
    const text = readFileSync(`${entry.parentPath}/${entry.name}`, 'utf8')
    for (const [, key] of text.matchAll(/(?:\$i18n\(\s*'|(?<!:)(?:label|submit)-key="|(?:labelKey|textKey): ')([a-z][a-z0-9-]+)/g)) keys.add(key)
  }
  return keys
}

describe('i18n files', () => {
  it('have the same keys in every language and in qqq', () => {
    expect(keysOf('en')).toEqual(keysOf('fr'))
    expect(keysOf('qqq')).toEqual(keysOf('fr'))
  })

  it('define every key the code uses', () => {
    const defined = new Set(keysOf('fr'))
    const missing = [...keysUsedInSource()].filter((k) => !defined.has(k) && !k.startsWith('character-picker-'))
    expect(missing).toEqual([])
  })
})
