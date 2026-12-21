import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import FontPicker from './FontPicker.vue'

describe('FontPicker', () => {
  it('goes back to the default font', async () => {
    const wrapper = mount(FontPicker, { props: { font: { source: 'url', url: 'x' } } })
    await wrapper.find('select').setValue('default')
    expect(wrapper.emitted('use-default')).toHaveLength(1)
  })

  it('applies a font from a web address', async () => {
    const wrapper = mount(FontPicker, { props: { font: { source: 'default' } } })
    await wrapper.find('select').setValue('url')
    await wrapper.find('input[type=url]').setValue('https://example.org/f.woff2')
    await wrapper.find('form').trigger('submit')
    expect(wrapper.emitted('use-url')).toEqual([['https://example.org/f.woff2']])
  })

  it('reads a font file', async () => {
    const wrapper = mount(FontPicker, { props: { font: { source: 'file', name: 'a.ttf', url: 'data:' } } })
    const input = wrapper.find('input[type=file]')
    const file = new File(['abc'], 'b.ttf', { type: 'font/ttf' })
    Object.defineProperty(input.element, 'files', { value: [file] })
    await input.trigger('change')
    await new Promise((r) => setTimeout(r, 20))
    const [[name, url]] = wrapper.emitted('use-file')
    expect(name).toBe('b.ttf')
    expect(url).toMatch(/^data:font\/ttf;base64,/)
  })

  it('shows the new font address when the font changes, such as another child', async () => {
    const wrapper = mount(FontPicker, { props: { font: { source: 'url', url: 'https://a.org/a.woff2' } } })
    await wrapper.setProps({ font: { source: 'url', url: 'https://b.org/b.woff2' } })
    expect(wrapper.find('input[type=url]').element.value).toBe('https://b.org/b.woff2')
  })
})
