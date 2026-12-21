import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import * as fontFaces from '@/services/fontFaces.js'
import FontPreview from './FontPreview.vue'

describe('FontPreview', () => {
  it('shows a short sample text in the font', async () => {
    const wrapper = mount(FontPreview, { props: { url: '/fonts/a.woff2' } })
    await flushPromises()
    expect(wrapper.text()).toBe('font-preview-sample')
    expect(wrapper.attributes('style')).toContain('font-family')
  })

  it('updates when the font changes', async () => {
    const wrapper = mount(FontPreview, { props: { url: '/fonts/a.woff2' } })
    await wrapper.setProps({ url: '/fonts/b.woff2' })
    await flushPromises()
    expect(wrapper.attributes('data-url')).toBe('/fonts/b.woff2')
  })

  it('keeps the latest font when an older one finishes loading later', async () => {
    const pending = {}
    vi.spyOn(fontFaces, 'loadFontFace').mockImplementation(
      (url) => new Promise((resolve) => (pending[url] = () => resolve(`family-${url}`))),
    )
    const wrapper = mount(FontPreview, { props: { url: 'a' } })
    await wrapper.setProps({ url: 'b' })
    pending.b()
    await flushPromises()
    pending.a()
    await flushPromises()
    expect(wrapper.attributes('style')).toContain('family-b')
    vi.restoreAllMocks()
  })
})
