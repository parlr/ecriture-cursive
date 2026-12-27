<script setup lang="ts">
import { onActivated, onBeforeUnmount, onDeactivated, onMounted, ref, watch } from 'vue'
import { useModelFonts } from '@/composables/useModelFonts.ts'
import { DEFAULT_CHARACTERS } from '@/domain/characters.ts'
import type { FontUrls } from '@/domain/fonts.ts'
import {
  EM_SQUARE,
  type GlyphLayout,
  type GlyphMetrics,
  alphaMask,
  glyphLayout,
  maskOutline,
  penFor,
  practiceGrid,
  sideSpaces,
} from '@/domain/glyph.ts'
import { isSquareScript } from '@/domain/scripts.ts'
import { compareMasks } from '@/domain/similarity.ts'

const props = withDefaults(defineProps<{ character: string; fonts: FontUrls; ink?: string }>(), { ink: '#6236ff' })
const emit = defineEmits<{ score: [score: number]; cleared: []; stroke: []; undone: [strokesLeft: number] }>()

type Point = [x: number, y: number]
type Pen = CanvasRenderingContext2D

const GRADING_SCALE = 0.25
const GHOST = '#c9c7d6'
const GRID = '#e4e2ee'
// Tall and deep glyphs, so every character is drawn at the same size.
const REFERENCE_TEXT = `${DEFAULT_CHARACTERS}ÀÉÈÊÇ`
const MEASURE_SIZE = 100

const frame = ref<HTMLElement | null>(null)
const modelCanvas = ref<HTMLCanvasElement | null>(null)
const drawCanvas = ref<HTMLCanvasElement | null>(null)
// Null until the fonts are ready: no letter is drawn before.
const loadedFonts = useModelFonts(() => props.fonts)
let layout: GlyphLayout | null = null
let size = { width: 0, height: 0 }
// Each stroke is the list of points from finger down to finger up, so the last one can be undone.
let strokes: Point[][] = []
// The finger drawing the current stroke; any other touch meanwhile, such as a palm, is ignored.
let activePointer: number | null = null
let observer: ResizeObserver | null = null

const context = (canvas: HTMLCanvasElement | null) => canvas?.getContext?.('2d') ?? null

function fitCanvas(canvas: HTMLCanvasElement | null) {
  if (!canvas) return null
  const ratio = window.devicePixelRatio || 1
  canvas.width = Math.round(size.width * ratio)
  canvas.height = Math.round(size.height * ratio)
  const ctx = context(canvas)
  ctx?.setTransform(ratio, 0, 0, ratio, 0, 0)
  return ctx
}

const square = () => isSquareScript(props.character)

function drawGlyph(ctx: Pen, { fontSize, x, baseline }: GlyphLayout, fontStack: string, text: string, scale = 1) {
  ctx.font = `${fontSize * scale}px ${fontStack}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.fillText(text, x * scale, baseline * scale)
}

/** The glyph graded against, its outline thickened where the font's strokes are thinner than the pen. */
function drawMask(ctx: Pen, at: GlyphLayout, fontStack: string, scale: number) {
  drawGlyph(ctx, at, fontStack, props.character, scale)
  const outline = maskOutline(props.character, at.fontSize * scale)
  if (!outline) return
  ctx.lineWidth = outline
  ctx.lineJoin = 'round'
  ctx.strokeText(props.character, at.x * scale, at.baseline * scale)
}

/** The 田 grid that children learning Chinese, Japanese or Korean write in. */
function drawPracticeGrid(ctx: Pen, at: GlyphLayout) {
  const { left, top, size: side } = practiceGrid(at)
  ctx.strokeStyle = GRID
  ctx.lineWidth = 2
  ctx.strokeRect(left, top, side, side)
  ctx.setLineDash([8, 8])
  ctx.beginPath()
  ctx.moveTo(left + side / 2, top)
  ctx.lineTo(left + side / 2, top + side)
  ctx.moveTo(left, top + side / 2)
  ctx.lineTo(left + side, top + side / 2)
  ctx.stroke()
  ctx.setLineDash([])
}

/**
 * The letter with spaces around it: they carry the writing lines past the letter.
 * A square glyph has no writing lines: its grid is drawn apart.
 */
function modelText(ctx: Pen, fontSize: number, fontStack: string) {
  if (square()) return props.character
  ctx.font = `${fontSize}px ${fontStack}`
  const spaces = ' '.repeat(sideSpaces(size.width, ctx.measureText(' ').width))
  return `${spaces}${props.character}${spaces}`
}

function measure(ctx: Pen | null, fontStack: string): GlyphMetrics {
  const fallback = { ascent: 1, descent: 0.5, width: 1 }
  if (square()) return EM_SQUARE
  if (!ctx) return fallback
  ctx.font = `${MEASURE_SIZE}px ${fontStack}`
  const all = ctx.measureText(REFERENCE_TEXT)
  const glyph = ctx.measureText(props.character)
  return {
    ascent: all.actualBoundingBoxAscent / MEASURE_SIZE || fallback.ascent,
    descent: all.actualBoundingBoxDescent / MEASURE_SIZE || fallback.descent,
    width:
      Math.max(glyph.width, glyph.actualBoundingBoxLeft + glyph.actualBoundingBoxRight) /
        MEASURE_SIZE || fallback.width,
  }
}

/**
 * Moves a point drawn on the old layout to the same place on the new one, so the ink stays on
 * the letter when the board changes size, such as entering fullscreen.
 */
function relayout(from: GlyphLayout | null, to: GlyphLayout) {
  const scale = from?.fontSize ? to.fontSize / from.fontSize : 1
  const origin = from ?? to
  return ([x, y]: Point): Point => [to.x + (x - origin.x) * scale, to.baseline + (y - origin.baseline) * scale]
}

function render() {
  const fonts = loadedFonts.value
  if (!fonts) return
  // Off the page, the frame has no size: the ink keeps its last layout until the child returns.
  if (!frame.value?.isConnected) return
  const { width, height } = frame.value.getBoundingClientRect()
  size = { width, height }
  const next = glyphLayout(width, height, measure(context(modelCanvas.value), fonts.display), penFor(props.character))
  strokes = strokes.map((stroke) => stroke.map(relayout(layout, next)))
  layout = next
  const model = fitCanvas(modelCanvas.value)
  if (model) {
    if (square()) drawPracticeGrid(model, next)
    model.fillStyle = GHOST
    drawGlyph(model, next, fonts.display, modelText(model, next.fontSize, fonts.display))
  }
  const pen = fitCanvas(drawCanvas.value)
  if (pen) {
    pen.lineWidth = next.lineWidth
    pen.lineCap = 'round'
    pen.lineJoin = 'round'
    pen.strokeStyle = props.ink
  }
  // A stroke in progress goes on: redraw leaves its path open for the next point.
  redraw()
}

function grade() {
  const fonts = loadedFonts.value
  if (!fonts || !layout || !drawCanvas.value) return
  const width = Math.max(1, Math.round(size.width * GRADING_SCALE))
  const height = Math.max(1, Math.round(size.height * GRADING_SCALE))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = context(canvas)
  if (!ctx) return
  drawMask(ctx, layout, fonts.mask, GRADING_SCALE)
  const model = alphaMask(ctx.getImageData(0, 0, width, height).data)
  ctx.clearRect(0, 0, width, height)
  ctx.drawImage(drawCanvas.value, 0, 0, width, height)
  const drawn = alphaMask(ctx.getImageData(0, 0, width, height).data)
  const tolerance = Math.max(1, Math.round(layout.tolerance * GRADING_SCALE))
  emit('score', compareMasks(model, drawn, { width, height, tolerance }))
}

function point(event: PointerEvent, canvas: HTMLCanvasElement): Point {
  const rect = canvas.getBoundingClientRect()
  return [event.clientX - rect.left, event.clientY - rect.top]
}

const pointerOf = (event: PointerEvent) => event.pointerId ?? 0
const isActive = (event: PointerEvent) => activePointer !== null && pointerOf(event) === activePointer

function start(event: PointerEvent) {
  if (activePointer !== null) return
  const canvas = drawCanvas.value
  const pen = context(canvas)
  if (!canvas || !pen) return
  activePointer = pointerOf(event)
  canvas.setPointerCapture?.(event.pointerId)
  const at = point(event, canvas)
  strokes.push([at])
  pen.beginPath()
  pen.moveTo(...at)
  pen.lineTo(...at)
  pen.stroke()
}

function move(event: PointerEvent) {
  const canvas = drawCanvas.value
  const pen = context(canvas)
  if (!isActive(event) || !canvas || !pen) return
  const at = point(event, canvas)
  strokes.at(-1)?.push(at)
  pen.lineTo(...at)
  pen.stroke()
}

function finishStroke() {
  if (activePointer === null) return
  activePointer = null
  emit('stroke')
}

function end(event: PointerEvent) {
  if (isActive(event)) finishStroke()
}

function check() {
  if (strokes.length) grade()
}

function redraw() {
  const pen = context(drawCanvas.value)
  if (!pen) return
  pen.clearRect(0, 0, size.width, size.height)
  for (const [first, ...rest] of strokes) {
    pen.beginPath()
    pen.moveTo(...first)
    for (const at of [first, ...rest]) pen.lineTo(...at)
    pen.stroke()
  }
}

/** Removes the last stroke and reports how many are left. */
function undo() {
  if (activePointer !== null) return
  strokes.pop()
  redraw()
  emit('undone', strokes.length)
}

function clear() {
  context(drawCanvas.value)?.clearRect(0, 0, size.width, size.height)
  strokes = []
  activePointer = null
  emit('cleared')
}

defineExpose({ clear, check, undo })

onMounted(() => {
  render()
  if (typeof ResizeObserver !== 'undefined' && frame.value) {
    observer = new ResizeObserver(render)
    observer.observe(frame.value)
  }
})
onBeforeUnmount(() => observer?.disconnect())
onActivated(render)
// The finger can no longer be followed once the board leaves the page.
onDeactivated(finishStroke)
watch(loadedFonts, render)
watch(
  () => props.ink,
  (ink) => {
    const pen = drawCanvas.value?.getContext('2d')
    if (pen) pen.strokeStyle = ink
  },
)
</script>

<template>
  <div ref="frame" class="relative min-h-0 flex-1 overflow-hidden rounded-2xl bg-white">
    <canvas ref="modelCanvas" class="absolute inset-0 size-full" aria-hidden="true" />
    <canvas
      ref="drawCanvas"
      role="img"
      :aria-label="$i18n('tracing-board-label', character)"
      class="absolute inset-0 size-full touch-none"
      @pointerdown="start"
      @pointermove="move"
      @pointerup="end"
      @pointercancel="end"
    />
  </div>
</template>
