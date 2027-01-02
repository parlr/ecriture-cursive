import type { FontUrls } from '@/domain/fonts.ts'

/** The CSS font stacks to draw a character with. */
export interface FontStacks {
  display: string
  mask: string
}

/** How long to wait for a font whose address does not answer. */
export const FONT_TIMEOUT_MS = 5_000

const BROWSER_FONT: FontStacks = { display: 'cursive', mask: 'cursive' }

// By address: the promise of a CSS family name. A failure is kept too, so practice waits only once.
const loaded = new Map<string, Promise<string>>()
const failed = new Set<string>()
let familyCount = 0

const timeout = (ms: number) =>
  new Promise<never>((_, reject) => setTimeout(() => reject(new Error('The font took too long to load')), ms))

/** Loads a font once and returns the CSS family name to draw with. */
function loadFontFace(url: string): Promise<string> {
  if (typeof FontFace === 'undefined') return Promise.resolve('cursive')
  const known = loaded.get(url)
  if (known) return known
  const family = `model-font-${familyCount++}`
  const arrival = new FontFace(family, `url("${url}")`).load().then((face) => {
    document.fonts.add(face)
    return family
  })
  const inTime = Promise.race([arrival, timeout(FONT_TIMEOUT_MS)])
  loaded.set(url, inTime)
  inTime.catch(() => {
    // An earlier try may have arrived meanwhile: then the font works.
    if (loaded.get(url) === inTime) failed.add(url)
  })
  // A font that arrives late serves the next characters.
  arrival.then(
    () => {
      loaded.set(url, arrival)
      failed.delete(url)
    },
    () => {},
  )
  return inTime
}

/** Tries a font chosen in the settings, again if it failed before. Rejects when it does not work. */
export function tryFont(url: string): Promise<string> {
  if (failed.delete(url)) loaded.delete(url)
  return loadFontFace(url)
}

const fontStack = (...families: string[]) => families.map((family) => `"${family}"`).join(', ')

async function loadStacks({ display, mask, missing }: FontUrls): Promise<FontStacks> {
  const urls = [display, mask, missing ?? []].flat()
  const [displayFamily, maskFamily, ...rest] = await Promise.all(urls.map(loadFontFace))
  return { display: fontStack(displayFamily, ...rest), mask: fontStack(maskFamily, ...rest) }
}

/**
 * Loads the fonts of `modelFontUrls`, and answers with the CSS font stacks to draw with: the backup
 * fonts when a custom one does not load, or else the browser's. `missing` is one font or several,
 * for the glyphs the first one lacks.
 */
export async function loadModelFonts({ backup, ...urls }: FontUrls): Promise<FontStacks> {
  try {
    return await loadStacks(urls)
  } catch {
    return backup ? loadModelFonts(backup) : BROWSER_FONT
  }
}
