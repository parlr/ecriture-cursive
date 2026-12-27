const loaded = new Map()
let familyCount = 0

/** Loads a font file once and returns the CSS family name to draw with. */
export function loadFontFace(url) {
  if (typeof FontFace === 'undefined') return Promise.resolve('cursive')
  if (!loaded.has(url)) {
    const family = `model-font-${familyCount++}`
    const face = new FontFace(family, `url("${url}")`)
    const promise = face.load().then((f) => {
      document.fonts.add(f)
      return family
    })
    promise.catch(() => loaded.delete(url))
    loaded.set(url, promise)
  }
  return loaded.get(url)
}
