import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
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
})
