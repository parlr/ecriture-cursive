import { render, screen } from '@testing-library/vue'
import { flushPromises } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { loadModelFonts } from '@/services/fontFaces.js'
import FontPreview from './FontPreview.vue'

vi.mock('@/services/fontFaces.js', () => ({ loadModelFonts: vi.fn() }))

const fonts = { display: 'a', mask: 'a' }
const querySample = () => screen.queryByText('font-preview-sample')
let answer
beforeEach(() => {
  loadModelFonts.mockImplementation(() => new Promise((resolve) => (answer = resolve)))
})

async function renderLoaded(loaded) {
  render(FontPreview, { props: { fonts } })
  answer(loaded)
  await flushPromises()
}

describe('FontPreview', () => {
  it('shows the sample text only once its font is loaded', async () => {
    render(FontPreview, { props: { fonts } })
    expect(querySample()).not.toBeInTheDocument()
    answer({ display: 'family-a', failed: false })
    await flushPromises()
    expect(querySample().style.fontFamily).toBe('family-a')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('warns when the font does not work, and shows the one used instead', async () => {
    await renderLoaded({ display: 'marelle', failed: true })
    expect(screen.getByRole('alert')).toHaveTextContent('font-preview-error')
    expect(querySample().style.fontFamily).toBe('marelle')
  })
})
