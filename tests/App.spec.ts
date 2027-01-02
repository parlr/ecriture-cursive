import { render, screen, within } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { flushPromises } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import App from '../src/App.vue'
import { createAppRouter } from '../src/router.ts'
import { setupApp } from '../src/components/organisms/testing.ts'

async function renderApp() {
  const { pinia } = setupApp()
  const router = createAppRouter('memory')
  router.push('/')
  await router.isReady()
  const setLocale = vi.fn()
  render(App, { global: { plugins: [pinia, router], provide: { setLocale } } })
  await flushPromises()
  return { setLocale }
}

const welcome = () => screen.getByRole('dialog', { name: 'welcome-dialog-title' })

async function startAs(name: string) {
  await userEvent.type(within(welcome()).getByRole('textbox'), name)
  await userEvent.click(within(welcome()).getByRole('button', { name: 'welcome-dialog-start' }))
}

describe('App', () => {
  it('asks for a name on the first visit', async () => {
    await renderApp()
    expect(welcome()).toBeInTheDocument()
  })

  it('opens practice once a name is given', async () => {
    await renderApp()
    await startAs('Ulysse')
    expect(screen.getByRole('banner')).toHaveTextContent('Ulysse')
    expect(screen.getByRole('img', { name: /^tracing-board-label/ })).toBeInTheDocument()
  })

  it('switches the interface to the chosen language', async () => {
    const { setLocale } = await renderApp()
    expect(setLocale).toHaveBeenLastCalledWith('en') // jsdom's browser language
    await userEvent.click(within(welcome()).getByRole('button', { name: 'Français' }))
    expect(setLocale).toHaveBeenLastCalledWith('fr')
    expect(document.documentElement.lang).toBe('fr')
  })

  it('names the page in the interface language', async () => {
    await renderApp()
    expect(document.title).toBe('app-title')
  })
})

describe('App theme', () => {
  it('paints the interface with the current child color', async () => {
    await renderApp()
    await startAs('Léa')
    const { useSettingsStore } = await import('../src/stores/settings.ts')
    useSettingsStore().setColor('#db2777')
    await nextTick()
    expect(document.documentElement.style.getPropertyValue('--color-primary')).toBe('#db2777')
  })

  it('keeps a styleguide demo color inside its own screen', async () => {
    document.documentElement.style.setProperty('--color-primary', '#3b2fc9')
    const { pinia } = setupApp()
    const { STORAGE, createMemoryStorage } = await import('../src/stores/storage.ts')
    const router = createAppRouter('memory')
    router.push('/')
    await router.isReady()
    const { useSettingsStore } = await import('../src/stores/settings.ts')
    const { container } = render(App, {
      global: { plugins: [pinia, router], provide: { setLocale: () => {}, [STORAGE]: createMemoryStorage() } },
    })
    useSettingsStore().setColor('#db2777')
    await flushPromises()
    expect(document.documentElement.style.getPropertyValue('--color-primary')).toBe('#3b2fc9')
    expect(container.firstElementChild).toHaveStyle({ '--color-primary': '#db2777' })
  })
})

describe('App practice state', () => {
  const click = (name: string) => userEvent.click(screen.getByRole('button', { name }))
  const tracing = () => screen.getByRole('img', { name: /^tracing-board-label/ }).getAttribute('aria-label')

  async function visit(page: string) {
    await click(`top-bar-${page}`)
    await flushPromises()
  }

  async function startOnSecondCharacter() {
    await renderApp()
    await startAs('Ulysse')
    const { useSettingsStore } = await import('../src/stores/settings.ts')
    useSettingsStore().setCharacters('ab')
    await nextTick()
    await click('practice-session-skip')
    expect(tracing()).toBe('tracing-board-label(b)')
  }

  it.each(['settings', 'leaderboard'])('is kept after a visit to the %s', async (page) => {
    await startOnSecondCharacter()
    await visit(page)
    expect(screen.queryByRole('img', { name: /^tracing-board-label/ })).not.toBeInTheDocument()
    await visit('practice')
    expect(tracing()).toBe('tracing-board-label(b)')
  })

  it('starts over when the characters changed in the settings', async () => {
    await startOnSecondCharacter()
    await visit('settings')
    const { useSettingsStore } = await import('../src/stores/settings.ts')
    useSettingsStore().setCharacters('xyz')
    await visit('practice')
    expect(tracing()).toBe('tracing-board-label(x)')
  })

  it('is not handed to another child', async () => {
    await startOnSecondCharacter()
    await visit('settings')
    const { useSettingsStore } = await import('../src/stores/settings.ts')
    const { useUsersStore } = await import('../src/stores/users.ts')
    useUsersStore().addUser('Merlin')
    useSettingsStore().setCharacters('ab')
    await visit('practice')
    expect(tracing()).toBe('tracing-board-label(a)')
  })
})
