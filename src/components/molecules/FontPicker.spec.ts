import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import FontPicker from './FontPicker.vue'

type Source = 'default' | 'url'
const ADDRESS = 'https://a.org/a.woff2'

const renderPicker = (props: { source?: Source; address?: string } = {}) => render(FontPicker, { props: { source: 'default', ...props } })
const pill = (source: Source) => screen.getByRole('button', { name: `font-picker-${source}` })
const queryAddress = () => screen.queryByRole('textbox', { name: 'font-picker-url-placeholder' })

describe('FontPicker', () => {
  it('shows one pill per source, with the one in use pressed', () => {
    renderPicker({ source: 'url', address: ADDRESS })
    expect(pill('default')).toHaveAttribute('aria-pressed', 'false')
    expect(pill('url')).toHaveAttribute('aria-pressed', 'true')
  })

  it('goes back to the default font', async () => {
    const { emitted } = renderPicker({ source: 'url', address: ADDRESS })
    await userEvent.click(pill('default'))
    expect(emitted('use-default')).toHaveLength(1)
  })

  describe('web address', () => {
    it('asks for an address, and keeps the font in use until it is applied', async () => {
      const { emitted } = renderPicker()
      expect(queryAddress()).not.toBeInTheDocument()
      await userEvent.click(pill('url'))
      expect(pill('default')).toHaveAttribute('aria-pressed', 'true')
      await userEvent.type(queryAddress()!, ADDRESS)
      await userEvent.click(screen.getByRole('button', { name: 'font-picker-apply' }))
      expect(emitted('use-url')).toEqual([[ADDRESS]])
    })

    it('ignores an empty address', async () => {
      const { emitted } = renderPicker()
      await userEvent.click(pill('url'))
      await userEvent.click(screen.getByRole('button', { name: 'font-picker-apply' }))
      expect(emitted('use-url')).toBeUndefined()
    })

    it('hides the field when another source is tapped', async () => {
      renderPicker()
      await userEvent.click(pill('url'))
      await userEvent.click(pill('default'))
      expect(queryAddress()).not.toBeInTheDocument()
    })

    it('brings back the last address in one tap', async () => {
      const { emitted } = renderPicker({ address: ADDRESS })
      await userEvent.click(pill('url'))
      expect(emitted('use-url')).toEqual([[ADDRESS]])
      expect(queryAddress()).toHaveValue(ADDRESS)
    })

    it('shows the new address when the font changes, such as for another child', async () => {
      const { rerender } = renderPicker({ source: 'url', address: ADDRESS })
      await rerender({ address: 'https://b.org/b.woff2' })
      expect(queryAddress()).toHaveValue('https://b.org/b.woff2')
    })
  })
})
