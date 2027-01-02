import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { flushPromises } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { loadModelFonts } from '@/services/fontFaces.ts'
import FontPreview from './FontPreview.vue'

vi.mock('@/services/fontFaces.ts', () => ({ loadModelFonts: vi.fn() }))

const fonts = { display: 'a', mask: 'a' }
const queryText = () => screen.queryByRole('textbox', { name: 'font-preview-label' })
const text = () => screen.getByRole('textbox', { name: 'font-preview-label' })

interface Trial {
  isLoading?: boolean
  hasFailed?: boolean
}
const renderPreview = (props: Trial = {}) => render(FontPreview, { props: { fonts, characters: 'aé水', ...props } })
async function renderLoaded(props: Trial = {}) {
  const view = renderPreview(props)
  await flushPromises()
  return view
}

beforeEach(() => {
  vi.mocked(loadModelFonts).mockImplementation(async ({ display, mask }) => ({ display: `family-${display}`, mask: `family-${mask}` }))
})

describe('FontPreview', () => {
  it('shows the sample text in its font, and nothing in another font before', async () => {
    renderPreview()
    expect(queryText()).not.toBeInTheDocument()
    await flushPromises()
    expect(text()).toHaveValue('font-preview-sample')
    expect(text().style.fontFamily).toBe('family-a')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows that a new font is on its way', async () => {
    await renderLoaded({ isLoading: true })
    expect(screen.getByRole('status', { name: 'font-preview-loading' })).toBeInTheDocument()
    expect(queryText()).not.toBeInTheDocument()
  })

  it('warns when the new font does not work, and shows the one still in use', async () => {
    await renderLoaded({ hasFailed: true })
    expect(screen.getByRole('alert')).toHaveTextContent('font-preview-error')
    expect(text().style.fontFamily).toBe('family-a')
  })

  it('keeps a pasted text while another font loads, to compare fonts', async () => {
    const { rerender } = await renderLoaded()
    await userEvent.clear(text())
    await userEvent.click(text())
    await userEvent.paste('Çà ß 水')
    await rerender({ isLoading: true })
    await rerender({ isLoading: false, fonts: { display: 'b', mask: 'b' } })
    await flushPromises()
    expect(text()).toHaveValue('Çà ß 水')
    expect(text().style.fontFamily).toBe('family-b')
  })

  it('can be emptied without the sample coming back', async () => {
    await renderLoaded()
    await userEvent.clear(text())
    expect(text()).toHaveValue('')
  })

  it('fills in the characters the child writes', async () => {
    await renderLoaded()
    await userEvent.click(screen.getByRole('button', { name: 'font-preview-characters' }))
    expect(text()).toHaveValue('aé水')
  })
})
