// Usage: see README.md
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { Camera } from './camera.ts'
import { toSrt, toVtt } from './captions.ts'
import { Finger } from './finger.ts'
import { FORMATS, formatName } from './formats.ts'
import { play } from './scenario.ts'

const APP_URL = process.env.APP_URL ?? 'https://parlr.github.io/ecriture-cursive/'
const OUTPUT = process.argv[2] ?? fileURLToPath(new URL('output', import.meta.url))
const STAGE_URL = 'https://stage.invalid/'
// A rehearsal films 2 images per second instead of 30, to check the story quickly.
const REHEARSAL = process.env.REHEARSAL === '1'
const FORMAT_NAME = formatName(process.env.FORMAT)
const FORMAT = FORMATS[FORMAT_NAME]
const NAME = `ecriture-cursive-tutoriel${FORMAT.fileSuffix}`

const STAGE = new URL('stage.html', import.meta.url)
const MARELLE = new URL('../src/assets/fonts/MarelleLIGNES-Regular.woff2', import.meta.url)
const NUNITO = new URL(import.meta.resolve('@fontsource-variable/nunito/files/nunito-latin-wght-normal.woff2'))

const fontFace = async (family: string, file: URL, weight = 'normal') => {
  const data = await readFile(file, 'base64')
  return `@font-face { font-family: '${family}'; font-weight: ${weight}; src: url(data:font/woff2;base64,${data}); }`
}

/** Runs in the app: remembers where the grey model is drawn, so the finger can follow it. */
function rememberModel() {
  const { fillText } = CanvasRenderingContext2D.prototype
  CanvasRenderingContext2D.prototype.fillText = function (text, x, y, ...rest) {
    fillText.call(this, text, x, y, ...rest)
    // The app also draws the letter on a detached canvas, to grade it.
    if (!this.canvas.isConnected) return
    const letterWidth = this.measureText(text.trim()).width
    window.drawnModel = { left: x - letterWidth / 2, baseline: y, fontSize: parseFloat(this.font) }
  }
}

await mkdir(OUTPUT, { recursive: true })
const fonts = [
  // The app asks for Nunito first, but does not ship it.
  await fontFace('Nunito', NUNITO, '200 1000'),
  await fontFace('Marelle LIGNES', MARELLE),
].join('\n')

const browser = await chromium.launch()
const page = await browser.newPage({
  locale: 'fr-FR',
  viewport: FORMAT.stage,
  deviceScaleFactor: FORMAT.scale,
})
page.on('pageerror', (error) => console.error('Page error:', error.message))
await page.clock.install()
await page.addInitScript(rememberModel)
// The app needs a secure page around it (crypto.randomUUID), so the stage gets an https address that is never fetched.
await page.route(STAGE_URL, async (route) =>
  route.fulfill({ contentType: 'text/html', body: await readFile(STAGE, 'utf8') }),
)
await page.goto(STAGE_URL)
await page.evaluate((format) => document.body.classList.add(format), FORMAT_NAME)
await page.addStyleTag({ content: fonts })
await page.evaluate(() => Promise.all([...document.fonts].map((font) => font.load())))

const app = page.frame({ name: 'app' })
if (!app) throw new Error('stage.html has no "app" frame')
const camera = new Camera(page, join(OUTPUT, `${NAME}.mp4`), { filmEvery: REHEARSAL ? 15 : 1 })
const finger = new Finger(camera, app, FORMAT.rest)

const openApp = async () => {
  await app.goto(APP_URL)
  await app.evaluate(() => localStorage.clear())
  await app.goto('about:blank')
  await app.goto(APP_URL)
  await app.addStyleTag({ content: fonts })
  await app.evaluate(() => document.fonts.load('800 16px Nunito'))
  await app.getByRole('dialog').waitFor()
}

const showCard = (id: string, shown: boolean) =>
  page.evaluate(({ id, shown }) => { document.getElementById(id)?.classList.toggle('shown', shown) }, { id, shown })

await play({ camera, finger, app, openApp, showCard })
await camera.finish()
await browser.close()

for (const language of ['fr', 'en'] as const) {
  await writeFile(join(OUTPUT, `${NAME}.${language}.srt`), toSrt(camera.cues, language))
  await writeFile(join(OUTPUT, `${NAME}.${language}.vtt`), toVtt(camera.cues, language))
}
console.log(`${camera.time.toFixed(1)} s, ${camera.cues.length} captions, in ${OUTPUT}/`)
