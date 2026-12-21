<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { DEFAULT_CHARACTERS } from '@/domain/characters.js'
import { alphaMask, glyphLayout } from '@/domain/glyph.js'
import { compareMasks } from '@/domain/similarity.js'
import { loadFontFace } from '@/services/fontFaces.js'

const props = defineProps({
  character: { type: String, required: true },
  fonts: { type: Object, required: true },
  ink: { type: String, default: '#3b2fc9' },
})
const emit = defineEmits(['score', 'cleared', 'stroke'])

const GRADING_SCALE = 0.25
const GHOST = '#c9c7d6'
// Tall and deep glyphs, so every character is drawn at the same size.
const REFERENCE_TEXT = `${DEFAULT_CHARACTERS}ÀÉÈÊÇ`
const MEASURE_SIZE = 100

const frame = ref(null)
const modelCanvas = ref(null)
const drawCanvas = ref(null)
const fontError = ref(false)
const families = { display: 'cursive', mask: 'cursive' }
let layout = null
let size = { width: 0, height: 0 }
let drawing = false
let hasInk = false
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

function drawGlyph(ctx, family, scale = 1) {
  ctx.font = `${layout.fontSize * scale}px "${family}"`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.fillText(props.character, layout.x * scale, layout.baseline * scale)
}

function measure(ctx) {
  const fallback = { ascent: 1, descent: 0.5, width: 1 }
  if (!ctx) return fallback
  ctx.font = `${MEASURE_SIZE}px "${families.display}"`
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

function render() {
  if (!frame.value) return
  const { width, height } = frame.value.getBoundingClientRect()
  size = { width, height }
  layout = glyphLayout(width, height, measure(context(modelCanvas.value)))
  const model = fitCanvas(modelCanvas.value)
  if (model) {
    model.fillStyle = GHOST
    drawGlyph(model, families.display)
  }
  const pen = fitCanvas(drawCanvas.value)
  if (pen) {
    pen.lineWidth = layout.lineWidth
    pen.lineCap = 'round'
    pen.lineJoin = 'round'
    pen.strokeStyle = props.ink
  }
  hasInk = false
}

async function loadFonts() {
  try {
    const [display, mask] = await Promise.all([
      loadFontFace(props.fonts.display),
      loadFontFace(props.fonts.mask),
    ])
    Object.assign(families, { display, mask })
    fontError.value = false
  } catch {
    Object.assign(families, { display: 'cursive', mask: 'cursive' })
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
  drawGlyph(ctx, families.mask, GRADING_SCALE)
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

function start(event) {
  const pen = context(drawCanvas.value)
  if (!pen) return
  drawing = true
  drawCanvas.value.setPointerCapture?.(event.pointerId)
  pen.beginPath()
  pen.moveTo(...point(event))
  pen.lineTo(...point(event))
  pen.stroke()
  hasInk = true
}

function move(event) {
  if (!drawing) return
  const pen = context(drawCanvas.value)
  pen.lineTo(...point(event))
  pen.stroke()
}

function end() {
  if (!drawing) return
  drawing = false
  if (hasInk) emit('stroke')
}

function check() {
  if (hasInk) grade()
}

function clear() {
  context(drawCanvas.value)?.clearRect(0, 0, size.width, size.height)
  hasInk = false
  emit('cleared')
}

defineExpose({ clear, check })

onMounted(() => {
  loadFonts()
  if (typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(render)
    observer.observe(frame.value)
  }
})
onBeforeUnmount(() => observer?.disconnect())
watch(() => [props.fonts.display, props.fonts.mask], loadFonts)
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
