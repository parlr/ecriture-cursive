import { render, screen, waitFor } from '@testing-library/vue'
import { describe, expect, it, vi } from 'vitest'
import * as fontFaces from '@/services/fontFaces.js'
import FontPreview from './FontPreview.vue'

const sample = () => screen.getByText('font-preview-sample')

describe('FontPreview', () => {
  it('shows a short sample text in the font', async () => {
    render(FontPreview, { props: { url: '/fonts/a.woff2' } })
    await waitFor(() => expect(sample().style.fontFamily).not.toBe(''))
  })

  it('updates when the font changes', async () => {
    const { rerender } = render(FontPreview, { props: { url: '/fonts/a.woff2' } })
    await rerender({ url: '/fonts/b.woff2' })
    expect(sample()).toHaveAttribute('data-url', '/fonts/b.woff2')
  })

  it('keeps the latest font when an older one finishes loading later', async () => {
    const pending = {}
    vi.spyOn(fontFaces, 'loadFontFace').mockImplementation(
      (url) => new Promise((resolve) => (pending[url] = () => resolve(`family-${url}`))),
    )
    const { rerender } = render(FontPreview, { props: { url: 'a' } })
    await rerender({ url: 'b' })
    pending.b()
    await waitFor(() => expect(sample().style.fontFamily).toContain('family-b'))
    pending.a()
    await new Promise((resolve) => setTimeout(resolve))
    expect(sample().style.fontFamily).toContain('family-b')
    vi.restoreAllMocks()
  })
})
