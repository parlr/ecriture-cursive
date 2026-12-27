import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, reactive } from 'vue'
import { loadModelFonts } from '@/services/fontFaces.js'
import { SLOW_MS, useModelFonts } from './useModelFonts.js'

vi.mock('@/services/fontFaces.js', () => ({ loadModelFonts: vi.fn() }))

let answers
let scope
beforeEach(() => {
  vi.useFakeTimers()
  answers = {}
  loadModelFonts.mockImplementation(({ display }) => new Promise((resolve) => (answers[display] = resolve)))
  scope = effectScope()
})
afterEach(() => {
  scope.stop()
  vi.useRealTimers()
})
const watchFonts = (props) => scope.run(() => useModelFonts(() => props.fonts))
const urls = (name) => ({ display: name, mask: name })

describe('useModelFonts', () => {
  it('has no fonts until they are loaded', async () => {
    const { fonts } = watchFonts({ fonts: urls('a') })
    expect(fonts.value).toBeNull()
    answers.a({ display: 'A' })
    await flushPromises()
    expect(fonts.value).toEqual({ display: 'A' })
  })

  it('calls the loading slow only after a moment', async () => {
    const { isSlow } = watchFonts({ fonts: urls('a') })
    vi.advanceTimersByTime(SLOW_MS - 1)
    expect(isSlow.value).toBe(false)
    vi.advanceTimersByTime(1)
    expect(isSlow.value).toBe(true)
    answers.a({ display: 'A' })
    await flushPromises()
    expect(isSlow.value).toBe(false)
  })

  it('waits again for new fonts, and ignores the older ones if they arrive later', async () => {
    const props = reactive({ fonts: urls('a') })
    const { fonts } = watchFonts(props)
    props.fonts = urls('b')
    await nextTick()
    answers.b({ display: 'B' })
    await flushPromises()
    answers.a({ display: 'A' })
    await flushPromises()
    expect(fonts.value).toEqual({ display: 'B' })
  })

  it('keeps its fonts when the same ones are asked again', async () => {
    const props = reactive({ fonts: urls('a') })
    const { fonts } = watchFonts(props)
    answers.a({ display: 'A' })
    await flushPromises()
    props.fonts = urls('a')
    await nextTick()
    expect(fonts.value).toEqual({ display: 'A' })
  })
})
