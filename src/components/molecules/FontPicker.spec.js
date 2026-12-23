import { render, screen, waitFor } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import FontPicker from './FontPicker.vue'

const source = () => screen.getByRole('combobox', { name: 'font-picker-source' })
const urlField = () => screen.getByRole('textbox', { name: 'font-picker-url-placeholder' })

describe('FontPicker', () => {
  it('goes back to the default font', async () => {
    const { emitted } = render(FontPicker, { props: { font: { source: 'url', url: 'x' } } })
    await userEvent.selectOptions(source(), 'default')
    expect(emitted('use-default')).toHaveLength(1)
  })

  it('applies a font from a web address', async () => {
    const { emitted } = render(FontPicker, { props: { font: { source: 'default' } } })
    await userEvent.selectOptions(source(), 'url')
    await userEvent.type(urlField(), 'https://example.org/f.woff2')
    await userEvent.click(screen.getByRole('button', { name: 'font-picker-apply' }))
    expect(emitted('use-url')).toEqual([['https://example.org/f.woff2']])
  })

  it('reads a font file', async () => {
    const { emitted } = render(FontPicker, { props: { font: { source: 'file', name: 'a.ttf', url: 'data:' } } })
    const input = screen.getByLabelText('font-picker-current-file(a.ttf)')
    await userEvent.upload(input, new File(['abc'], 'b.ttf', { type: 'font/ttf' }))
    await waitFor(() => expect(emitted('use-file')).toHaveLength(1))
    const [[name, url]] = emitted('use-file')
    expect(name).toBe('b.ttf')
    expect(url).toMatch(/^data:font\/ttf;base64,/)
  })

  it('shows the new font address when the font changes, such as another child', async () => {
    const { rerender } = render(FontPicker, { props: { font: { source: 'url', url: 'https://a.org/a.woff2' } } })
    await rerender({ font: { source: 'url', url: 'https://b.org/b.woff2' } })
    expect(urlField()).toHaveValue('https://b.org/b.woff2')
  })
})
