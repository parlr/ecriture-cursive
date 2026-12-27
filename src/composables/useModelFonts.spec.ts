import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { type EffectScope, effectScope, nextTick, reactive } from 'vue'
import type { FontUrls } from '@/domain/fonts.ts'
import { type FontStacks, loadModelFonts } from '@/services/fontFaces.ts'
import { useModelFonts } from './useModelFonts.ts'

vi.mock('@/services/fontFaces.ts', () => ({ loadModelFonts: vi.fn() }))

let answers: Record<string, (fonts: FontStacks) => void>
let scope: EffectScope
beforeEach(() => {
  answers = {}
  vi.mocked(loadModelFonts).mockImplementation(({ display }) => new Promise((resolve) => (answers[display] = resolve)))
  scope = effectScope()
})
afterEach(() => scope.stop())
const watchFonts = (props: { fonts: FontUrls }) => scope.run(() => useModelFonts(() => props.fonts))!
// The same shape before and after loading: web addresses, then font families.
const fontsNamed = (name: string) => ({ display: name, mask: name })

describe('useModelFonts', () => {
  it('has no fonts until they are loaded', async () => {
    const fonts = watchFonts({ fonts: fontsNamed('a') })
    expect(fonts.value).toBeNull()
    answers.a(fontsNamed('A'))
    await flushPromises()
    expect(fonts.value).toEqual(fontsNamed('A'))
  })

  it('ignores older fonts that arrive after the new ones', async () => {
    const props = reactive({ fonts: fontsNamed('a') })
    const fonts = watchFonts(props)
    props.fonts = fontsNamed('b')
    await nextTick()
    answers.b(fontsNamed('B'))
    await flushPromises()
    answers.a(fontsNamed('A'))
    await flushPromises()
    expect(fonts.value).toEqual(fontsNamed('B'))
  })

  it('keeps its fonts when the same ones are asked again', async () => {
    const props = reactive({ fonts: fontsNamed('a') })
    const fonts = watchFonts(props)
    answers.a(fontsNamed('A'))
    await flushPromises()
    props.fonts = fontsNamed('a')
    await nextTick()
    expect(fonts.value).toEqual(fontsNamed('A'))
  })
})
