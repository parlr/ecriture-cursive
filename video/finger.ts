import type { Frame, Locator, Page } from 'playwright'
import { FPS, type Camera } from './camera.ts'
import { evenCurve, type Point } from './curve.ts'
import { LETTERS } from './letters.ts'

/** Where the app has drawn its grey model, in pixels of the board. */
export type DrawnModel = { left: number; baseline: number; fontSize: number }

declare global {
  interface Window {
    drawnModel?: DrawnModel
  }
}

const ease = (t: number) => t * t * (3 - 2 * t)

async function boxOf(locator: Locator) {
  const box = await locator.boundingBox()
  if (!box) throw new Error(`Not on the screen: ${locator}`)
  return box
}

/** A finger on the screen: the dot people see, and the real pointer events the app gets. */
export class Finger {
  readonly camera: Camera
  readonly app: Frame
  readonly page: Page
  /** Where it waits, away from the letter and the buttons. */
  readonly rest: Point
  #at: Point

  constructor(camera: Camera, app: Frame, rest: Point) {
    this.camera = camera
    this.app = app
    this.page = camera.page
    this.rest = rest
    this.#at = rest
  }

  async show(shown = true) {
    await this.page.evaluate((on) => document.querySelector('.finger')?.classList.toggle('shown', on), shown)
  }

  async #place([x, y]: Point, pressed: boolean) {
    this.#at = [x, y]
    await this.page.evaluate(
      ([left, top, scale]) => {
        const finger = document.querySelector<HTMLElement>('.finger')
        if (finger) finger.style.transform = `translate(${left}px, ${top}px) scale(${scale})`
      },
      [x, y, pressed ? 0.75 : 1],
    )
    await this.page.mouse.move(x, y)
  }

  async moveTo(target: Point, seconds = 0.5) {
    const from = this.#at
    const steps = Math.round(seconds * FPS)
    for (let i = 1; i <= steps; i++) {
      const t = ease(i / steps)
      await this.#place([from[0] + (target[0] - from[0]) * t, from[1] + (target[1] - from[1]) * t], false)
      await this.camera.tick()
    }
  }

  /** Leaves the button it has just tapped, so people can read the screen. */
  async stepAside() {
    await this.moveTo(this.rest)
  }

  /** Points just above an element, without hiding it. */
  async pointAt(locator: Locator) {
    const { x, y, width } = await boxOf(locator)
    await this.moveTo([x + width / 2, y - 30])
  }

  async tap(locator: Locator, seconds?: number) {
    const { x, y, width, height } = await boxOf(locator)
    await this.moveTo([x + width / 2, y + height / 2], seconds)
    await this.#place(this.#at, true)
    await this.page.mouse.down()
    await this.camera.wait(0.12)
    await this.page.mouse.up()
    await this.#place(this.#at, false)
    await this.camera.wait(0.1)
  }

  /** Traces one stroke of a letter on the model the app has drawn. */
  async trace(letter: string, stroke: number, seconds: number) {
    const board = await boxOf(this.app.locator('canvas').last())
    const model = await this.app.evaluate(() => window.drawnModel)
    if (!model) throw new Error('The app has not drawn a letter yet')
    const toScreen = ([x, y]: Point): Point => [
      board.x + model.left + (x / 10) * model.fontSize,
      board.y + model.baseline - (y / 10) * model.fontSize,
    ]
    const [first, ...rest] = evenCurve(LETTERS[letter][stroke], Math.round(seconds * FPS)).map(toScreen)
    await this.moveTo(first, 0.4)
    await this.#place(first, true)
    await this.page.mouse.down()
    for (const point of rest) {
      await this.#place(point, true)
      await this.camera.tick()
    }
    await this.page.mouse.up()
    await this.#place(this.#at, false)
  }
}
