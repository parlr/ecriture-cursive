import { fireEvent, render, screen, within } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { flushPromises } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { FontUrls } from '@/domain/fonts.ts'
import { tryFont } from '@/services/fontFaces.ts'
import { useSettingsStore } from '@/stores/settings.ts'
import { useUsersStore } from '@/stores/users.ts'
import { setupApp } from './testing.ts'
import SettingsPanel from './SettingsPanel.vue'

vi.mock('@/services/fontFaces.ts', () => ({
  tryFont: vi.fn(),
  loadModelFonts: async ({ display, mask }: FontUrls) => ({ display, mask }),
}))

function renderPanel() {
  const { plugins } = setupApp()
  useUsersStore().addUser('Ulysse')
  return render(SettingsPanel, { global: { plugins } })
}

describe('SettingsPanel', () => {
  it('switches to random order', async () => {
    renderPanel()
    await userEvent.click(screen.getByRole('button', { name: 'settings-panel-random' }))
    expect(useSettingsStore().order).toBe('random')
  })

  it('sets the minimum success threshold', async () => {
    renderPanel()
    await fireEvent.update(screen.getByRole('slider', { name: 'settings-panel-threshold' }), '88')
    expect(useSettingsStore().threshold).toBe(88)
  })

  it('removes the digits', async () => {
    renderPanel()
    await userEvent.click(screen.getByRole('button', { name: 'character-picker-digits' }))
    expect(useSettingsStore().groups.digits).toBe(false)
  })

  it('resets the score of the current user', async () => {
    renderPanel()
    const users = useUsersStore()
    users.recordResult({ firstTry: true })
    await userEvent.click(screen.getByRole('button', { name: 'settings-panel-reset' }))
    expect(users.current?.total).toBe(0)
  })

  it('says the settings belong to the current child', () => {
    renderPanel()
    expect(screen.getByText('settings-panel-scope(Ulysse)')).toBeInTheDocument()
  })

  it('changes the theme color', async () => {
    renderPanel()
    await userEvent.click(screen.getAllByRole('radio')[1])
    expect(useSettingsStore().color).not.toBe('#6236ff')
  })

  it('changes the language', async () => {
    renderPanel()
    const languages = screen.getByRole('group', { name: 'locale-select-label' })
    await userEvent.click(within(languages).getByRole('button', { name: 'Français' }))
    expect(useSettingsStore().locale).toBe('fr')
  })

  it('previews the model font', async () => {
    renderPanel()
    expect(await screen.findByDisplayValue('font-preview-sample')).toBeInTheDocument()
  })

  it('fills the preview with the characters of the child', async () => {
    renderPanel()
    useSettingsStore().setCharacters('éß')
    await userEvent.click(await screen.findByRole('button', { name: 'font-preview-characters' }))
    expect(screen.getByRole('textbox', { name: 'font-preview-label' })).toHaveValue('éß')
  })

  it('comes back to an address after a tap on Marelle', async () => {
    renderPanel()
    vi.mocked(tryFont).mockResolvedValue('family')
    const settings = useSettingsStore()
    settings.useFontUrl('https://example.org/f.woff2')
    await userEvent.click(screen.getByRole('button', { name: 'font-picker-default' }))
    expect(settings.font.source).toBe('default')
    await userEvent.click(screen.getByRole('button', { name: 'font-picker-url' }))
    await flushPromises()
    expect(settings.font).toEqual({ source: 'url', url: 'https://example.org/f.woff2' })
  })

  describe('with a font from a web address', () => {
    const ADDRESS = 'https://example.org/f.woff2'
    let arrive: (family: string) => void
    let fail: (error: Error) => void
    beforeEach(() => {
      vi.mocked(tryFont).mockImplementation(() => new Promise((resolve, reject) => ([arrive, fail] = [resolve, reject])))
    })

    async function apply() {
      renderPanel()
      await userEvent.click(screen.getByRole('button', { name: 'font-picker-url' }))
      await userEvent.type(screen.getByRole('textbox', { name: 'font-picker-url-placeholder' }), ADDRESS)
      await userEvent.click(screen.getByRole('button', { name: 'font-picker-apply' }))
    }

    it('tries it here, then keeps its address', async () => {
      await apply()
      expect(screen.getByRole('status', { name: 'font-preview-loading' })).toBeInTheDocument()
      expect(useSettingsStore().font).toEqual({ source: 'default' })
      arrive('family')
      await flushPromises()
      expect(useSettingsStore().font).toEqual({ source: 'url', url: ADDRESS })
    })

    it('warns when it does not work, and keeps the font in use', async () => {
      await apply()
      fail(new Error())
      await flushPromises()
      expect(screen.getByRole('alert')).toHaveTextContent('font-preview-error')
      expect(useSettingsStore().font).toEqual({ source: 'default' })
    })

    it('is forgotten when another pill is tapped meanwhile', async () => {
      await apply()
      await userEvent.click(screen.getByRole('button', { name: 'font-picker-default' }))
      arrive('family')
      await flushPromises()
      expect(useSettingsStore().font).toEqual({ source: 'default' })
    })

    it('does not give it to another child chosen meanwhile', async () => {
      await apply()
      useUsersStore().addUser('Merlin')
      await flushPromises()
      arrive('family')
      await flushPromises()
      expect(useSettingsStore().font).toEqual({ source: 'default' })
    })
  })

  it('renames the current child', async () => {
    renderPanel()
    const name = screen.getByRole('textbox', { name: 'name-form-label' })
    expect(name).toHaveValue('Ulysse')
    await userEvent.clear(name)
    await userEvent.type(name, 'Ulysse B.')
    await userEvent.click(screen.getByRole('button', { name: 'settings-panel-name-save' }))
    expect(useUsersStore().current?.name).toBe('Ulysse B.')
  })
})
