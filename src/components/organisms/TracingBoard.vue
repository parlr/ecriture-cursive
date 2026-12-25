<script setup>
import { onActivated, onBeforeUnmount, onDeactivated, onMounted, ref, watch } from 'vue'
import { DEFAULT_CHARACTERS } from '@/domain/characters.js'
import { EM_SQUARE, alphaMask, glyphLayout, maskOutline, penFor, practiceGrid, sideSpaces } from '@/domain/glyph.js'
import { isSquareScript } from '@/domain/scripts.js'
import { compareMasks } from '@/domain/similarity.js'
import { loadFontFace } from '@/services/fontFaces.js'

const props = defineProps({
  character: { type: String, required: true },
  fonts: { type: Object, required: true },
  ink: { type: String, default: '#6236ff' },
})
const emit = defineEmits(['score', 'cleared', 'stroke', 'undone'])

const GRADING_SCALE = 0.25
const GHOST = '#c9c7d6'
const GRID = '#e4e2ee'
// Tall and deep glyphs, so every character is drawn at the same size.
const REFERENCE_TEXT = `${DEFAULT_CHARACTERS}ÀÉÈÊÇ`
const MEASURE_SIZE = 100

const frame = ref(null)
const modelCanvas = ref(null)
const drawCanvas = ref(null)
const fontError = ref(false)
const families = { display: 'cursive', mask: 'cursive', fallback: null }
let layout = null
let size = { width: 0, height: 0 }
// Each stroke is the list of points from finger down to finger up, so the last one can be undone.
let strokes = []
// The finger drawing the current stroke; any other touch meanwhile, such as a palm, is ignored.
let activePointer = null
let observer = null

const context = (canvas) => canvas?.getContext?.('2d') ?? null

function fitCanvas(canvas) {
  const ratio = window.devicePixelRatio || 1
  canvas.width = Math.round(size.width * ratio)
  canvas.height = Math.round(size.height * ratio)
  const ctx = context(canvas)
  ctx?.setTransform(ratio, 0, 0, ratio, 0, 0)
  return ctx
}

const square = () => isSquareScript(props.character)

/** The family to draw with, then the Noto Serif fallback for the glyphs a custom font lacks. */
const fontStack = (family) => [family, families.fallback].filter(Boolean).map((f) => `"${f}"`).join(', ')

function drawGlyph(ctx, family, text, scale = 1) {
  ctx.font = `${layout.fontSize * scale}px ${fontStack(family)}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.fillText(text, layout.x * scale, layout.baseline * scale)
}

/** The glyph graded against, its outline thickened where the font's strokes are thinner than the pen. */
function drawMask(ctx, scale) {
  drawGlyph(ctx, families.mask, props.character, scale)
  const outline = maskOutline(props.character, layout.fontSize * scale)
  if (!outline) return
  ctx.lineWidth = outline
  ctx.lineJoin = 'round'
  ctx.strokeText(props.character, layout.x * scale, layout.baseline * scale)
}

/** The 田 grid that children learning Chinese, Japanese or Korean write in. */
function drawPracticeGrid(ctx) {
  const { left, top, size: side } = practiceGrid(layout)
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
function modelText(ctx) {
  if (square()) return props.character
  ctx.font = `${layout.fontSize}px ${fontStack(families.display)}`
  const spaces = ' '.repeat(sideSpaces(size.width, ctx.measureText(' ').width))
  return `${spaces}${props.character}${spaces}`
}

function measure(ctx) {
  const fallback = { ascent: 1, descent: 0.5, width: 1 }
  if (square()) return EM_SQUARE
  if (!ctx) return fallback
  ctx.font = `${MEASURE_SIZE}px ${fontStack(families.display)}`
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
function relayout(from, to) {
  const scale = from?.fontSize ? to.fontSize / from.fontSize : 1
  const origin = from ?? to
  return ([x, y]) => [to.x + (x - origin.x) * scale, to.baseline + (y - origin.baseline) * scale]
}

function render() {
  // Off the page, the frame has no size: the ink keeps its last layout until the child returns.
  if (!frame.value?.isConnected) return
  const { width, height } = frame.value.getBoundingClientRect()
  size = { width, height }
  const previous = layout
  layout = glyphLayout(width, height, measure(context(modelCanvas.value)), penFor(props.character))
  strokes = strokes.map((stroke) => stroke.map(relayout(previous, layout)))
  const model = fitCanvas(modelCanvas.value)
  if (model) {
    if (square()) drawPracticeGrid(model)
    model.fillStyle = GHOST
    drawGlyph(model, families.display, modelText(model))
  }
  const pen = fitCanvas(drawCanvas.value)
  if (pen) {
    pen.lineWidth = layout.lineWidth
    pen.lineCap = 'round'
    pen.lineJoin = 'round'
    pen.strokeStyle = props.ink
  }
  // A stroke in progress goes on: redraw leaves its path open for the next point.
  redraw()
}

async function loadFonts() {
  try {
    // A Chinese, Japanese or Korean font loads only here, when one of its characters is traced.
    const [display, mask, fallback] = await Promise.all([
      loadFontFace(props.fonts.display),
      loadFontFace(props.fonts.mask),
      props.fonts.fallback ? loadFontFace(props.fonts.fallback) : null,
    ])
    Object.assign(families, { display, mask, fallback })
    fontError.value = false
  } catch {
    Object.assign(families, { display: 'cursive', mask: 'cursive', fallback: null })
    fontError.value = true
  }
  render()
}

function grade() {
  const width = Math.max(1, Math.round(size.width * GRADING_SCALE))
  const height = Math.max(1, Math.round(size.height * GRADING_SCALE))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = context(canvas)
  if (!ctx) return
  drawMask(ctx, GRADING_SCALE)
  const model = alphaMask(ctx.getImageData(0, 0, width, height).data)
  ctx.clearRect(0, 0, width, height)
  ctx.drawImage(drawCanvas.value, 0, 0, width, height)
  const drawn = alphaMask(ctx.getImageData(0, 0, width, height).data)
  const tolerance = Math.max(1, Math.round(layout.tolerance * GRADING_SCALE))
  emit('score', compareMasks(model, drawn, { width, height, tolerance }))
}

function point(event) {
  const rect = drawCanvas.value.getBoundingClientRect()
  return [event.clientX - rect.left, event.clientY - rect.top]
}

const pointerOf = (event) => event.pointerId ?? 0
const isActive = (event) => activePointer !== null && pointerOf(event) === activePointer

function start(event) {
  if (activePointer !== null) return
  const pen = context(drawCanvas.value)
  if (!pen) return
  activePointer = pointerOf(event)
  drawCanvas.value.setPointerCapture?.(event.pointerId)
  const at = point(event)
  strokes.push([at])
  pen.beginPath()
  pen.moveTo(...at)
  pen.lineTo(...at)
  pen.stroke()
}

function move(event) {
  if (!isActive(event)) return
  const at = point(event)
  strokes.at(-1).push(at)
  const pen = context(drawCanvas.value)
  pen.lineTo(...at)
  pen.stroke()
}

function finishStroke() {
  if (activePointer === null) return
  activePointer = null
  emit('stroke')
}

function end(event) {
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
  loadFonts()
  if (typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(render)
    observer.observe(frame.value)
  }
})
onBeforeUnmount(() => observer?.disconnect())
onActivated(render)
// The finger can no longer be followed once the board leaves the page.
onDeactivated(finishStroke)
watch(() => [props.fonts.display, props.fonts.mask, props.fonts.fallback], loadFonts)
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
    <p v-if="fontError" role="alert" class="absolute inset-x-3 top-3 rounded-xl bg-accent p-2 text-sm text-white">
      {{ $i18n('tracing-board-font-error') }}
    </p>
  </div>
</template>
