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
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows that a new font is on its way', async () => {
    render(FontPreview, { props: { fonts, isLoading: true } })
    await flushPromises()
    expect(screen.getByRole('status', { name: 'font-preview-loading' })).toBeInTheDocument()
    expect(querySample()).not.toBeInTheDocument()
  })

  it('warns when the new font does not work, and shows the one still in use', async () => {
    render(FontPreview, { props: { fonts, hasFailed: true } })
    await flushPromises()
    expect(screen.getByRole('alert')).toHaveTextContent('font-preview-error')
    expect(querySample().style.fontFamily).toBe('family-a')
  })
})
