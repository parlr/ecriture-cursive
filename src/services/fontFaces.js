/** How long to wait for a font whose address never answers. */
export const FONT_TIMEOUT_MS = 10_000

const BROWSER_FONT = { display: 'cursive', mask: 'cursive' }

const loaded = new Map()
let familyCount = 0

const timeout = (ms) =>
  new Promise((_, reject) => setTimeout(() => reject(new Error('The font took too long to load')), ms))

/** Loads a font file once and returns the CSS family name to draw with. */
function loadFontFace(url) {
  if (typeof FontFace === 'undefined') return Promise.resolve('cursive')
  if (!loaded.has(url)) {
    const family = `model-font-${familyCount++}`
    const arrival = new FontFace(family, `url("${url}")`).load().then((face) => {
      document.fonts.add(face)
      return family
    })
    loaded.set(url, Promise.race([arrival, timeout(FONT_TIMEOUT_MS)]))
    // Late or not, a font that arrives serves the next characters. One that fails is asked again.
    arrival.then(
      () => loaded.set(url, arrival),
      () => loaded.delete(url),
    )
  }
  return loaded.get(url)
}

const fontStack = (...families) => families.map((family) => `"${family}"`).join(', ')

async function loadStacks({ display, mask, missing }) {
  const [displayFamily, maskFamily, ...rest] = await Promise.all(
    [display, mask, missing].filter(Boolean).map(loadFontFace),
  )
  return { display: fontStack(displayFamily, ...rest), mask: fontStack(maskFamily, ...rest) }
}

/**
 * Loads the fonts of `modelFontUrls`, and answers with the CSS font stacks to draw with once they
 * are ready. When they do not load, it answers with the backup fonts, or else the browser's, and
 * `failed` is true.
 */
export async function loadModelFonts({ backup, ...urls }) {
  try {
    return { ...(await loadStacks(urls)), failed: false }
  } catch {
    const { display, mask } = backup ? await loadModelFonts(backup) : BROWSER_FONT
    return { display, mask, failed: true }
  }
}
