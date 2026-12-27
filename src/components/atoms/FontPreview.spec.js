import { render, screen } from '@testing-library/vue'
import { flushPromises } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { loadModelFonts } from '@/services/fontFaces.js'
import FontPreview from './FontPreview.vue'

vi.mock('@/services/fontFaces.js', () => ({ loadModelFonts: vi.fn() }))

const fonts = { display: 'a', mask: 'a' }
const querySample = () => screen.queryByText('font-preview-sample')
beforeEach(() => {
  loadModelFonts.mockImplementation(async ({ display }) => ({ display: `family-${display}` }))
})

describe('FontPreview', () => {
  it('shows the sample text in its font, and nothing in another font before', async () => {
    render(FontPreview, { props: { fonts } })
    expect(querySample()).not.toBeInTheDocument()
    await flushPromises()
    expect(querySample().style.fontFamily).toBe('family-a')
  })
})
