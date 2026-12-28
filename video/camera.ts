import { spawn } from 'node:child_process'
import { once } from 'node:events'
import type { Page } from 'playwright'
import type { Cue, Text } from './captions.ts'

declare global {
  interface Window {
    animationStarts?: WeakMap<Animation, number>
  }
}

export const FPS = 30
const FRAME_MS = 1000 / FPS

/** Runs in the page: puts every CSS animation at the film's time instead of the real one. */
function syncAnimations(now: number) {
  const starts = (window.animationStarts ??= new WeakMap())
  for (const animation of document.getAnimations()) {
    if (!starts.has(animation)) {
      animation.pause()
      starts.set(animation, now)
    }
    const elapsed = now - (starts.get(animation) ?? now)
    const end = Number(animation.effect?.getComputedTiming().endTime ?? 0)
    if (elapsed >= end) animation.finish()
    else animation.currentTime = elapsed
  }
}

/**
 * Films a page frame by frame, on a clock it controls: the video stays smooth on a slow computer.
 * While `rolling` is false, time goes on but nothing is filmed.
 */
export class Camera {
  readonly page: Page
  readonly cues: Cue[] = []
  rolling = false
  frames = 0
  readonly #filmEvery: number
  readonly #encoder
  #ticks = 0

  constructor(page: Page, output: string, { filmEvery = 1 } = {}) {
    this.page = page
    this.#filmEvery = filmEvery
    this.#encoder = spawn(
      'ffmpeg',
      ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', FPS / filmEvery, '-i', '-',
        '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p',
        '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-colorspace', 'bt709', '-color_primaries', 'bt709',
        '-color_trc', 'bt709', '-movflags', '+faststart', output].map(String),
      { stdio: ['pipe', 'inherit', 'inherit'] },
    )
  }

  get time() {
    return this.frames / FPS
  }

  async tick() {
    this.#ticks++
    // Whole milliseconds, without drift.
    const elapsed = Math.round(this.#ticks * FRAME_MS) - Math.round((this.#ticks - 1) * FRAME_MS)
    await this.page.clock.runFor(elapsed)
    const now = this.#ticks * FRAME_MS
    await Promise.all(this.page.frames().map((frame) => frame.evaluate(syncAnimations, now)))
    if (!this.rolling) return
    if (this.frames++ % this.#filmEvery !== 0) return
    const image = await this.page.screenshot({ type: 'jpeg', quality: 95 })
    if (!this.#encoder.stdin.write(image)) await once(this.#encoder.stdin, 'drain')
  }

  async wait(seconds: number) {
    for (let i = 0; i < Math.round(seconds * FPS); i++) await this.tick()
  }

  /** Shows a caption while the action plays, and at least `minimum` seconds, so people can read it. */
  async caption(text: Text, minimum: number, action = async () => {}) {
    const start = this.time
    await action()
    await this.wait(Math.max(0, minimum - (this.time - start)))
    this.cues.push({ start, end: this.time - 0.08, text })
  }

  async finish() {
    this.#encoder.stdin.end()
    const [code] = await once(this.#encoder, 'close')
    if (code !== 0) throw new Error(`ffmpeg stopped with code ${code}`)
  }
}
