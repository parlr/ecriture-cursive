/** How long to wait for a font whose address never answers. */
export const DOWNLOAD_TIMEOUT_MS = 10_000

const BROWSER_FONT = { display: 'cursive', mask: 'cursive' }

const loaded = new Map()
let familyCount = 0

/** Loads a font file once and returns the CSS family name to draw with. */
function loadFontFace(url) {
  if (typeof FontFace === 'undefined') return Promise.resolve('cursive')
  if (!loaded.has(url)) {
    const family = `model-font-${familyCount++}`
    const promise = new FontFace(family, `url("${url}")`).load().then((face) => {
      document.fonts.add(face)
      return family
    })
    promise.catch(() => loaded.delete(url))
    loaded.set(url, promise)
  }
  return loaded.get(url)
}

function toDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

async function download(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS) })
  if (!response.ok) throw new Error(`The font address answers ${response.status}`)
  return toDataUrl(await response.blob())
}

/**
 * Turns the address of a font, or a font file already read as a data URL, into a data URL that is
 * known to work. The settings keep it, so practice never waits for the network.
 */
export async function embedFont(url) {
  const data = url.startsWith('data:') ? url : await download(url)
  await loadFontFace(data)
  return data
}

const fontStack = (...families) => families.map((family) => `"${family}"`).join(', ')

/** Loads the fonts of `modelFontUrls`, and answers with the CSS font stacks to draw with. */
export async function loadModelFonts({ display, mask, missing }) {
  try {
    const [displayFamily, maskFamily, ...rest] = await Promise.all(
      [display, mask, missing].filter(Boolean).map(loadFontFace),
    )
    return { display: fontStack(displayFamily, ...rest), mask: fontStack(maskFamily, ...rest) }
  } catch {
    return BROWSER_FONT
  }
}
