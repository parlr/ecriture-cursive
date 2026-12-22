import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import App from '../src/App.vue'
import { createAppRouter } from '../src/router.js'
import { setupApp } from '../src/components/organisms/testing.js'

async function mountApp() {
  const { pinia } = setupApp()
  const router = createAppRouter('memory')
  router.push('/')
  await router.isReady()
  const setLocale = vi.fn()
  const wrapper = mount(App, { global: { plugins: [pinia, router], provide: { setLocale } } })
  await flushPromises()
  wrapper.setLocale = setLocale
  return wrapper
}

describe('App', () => {
  it('asks for a name on the first visit', async () => {
    const wrapper = await mountApp()
    expect(wrapper.find('[role=dialog]').text()).toContain('welcome-dialog-title')
  })

  it('opens practice once a name is given', async () => {
    const wrapper = await mountApp()
    await wrapper.find('[role=dialog] input').setValue('Ulysse')
    await wrapper.find('[role=dialog] form').trigger('submit')
    expect(wrapper.find('header').text()).toContain('Ulysse')
    expect(wrapper.find('canvas[aria-label]').exists()).toBe(true)
  })

  it('switches the interface to the chosen language', async () => {
    const wrapper = await mountApp()
    expect(wrapper.setLocale).toHaveBeenLastCalledWith('en') // jsdom's browser language
    await wrapper.find('[role=dialog] button[lang=fr]').trigger('click')
    expect(wrapper.setLocale).toHaveBeenLastCalledWith('fr')
    expect(document.documentElement.lang).toBe('fr')
  })
})

describe('App theme', () => {
  it('paints the interface with the current child color', async () => {
    const wrapper = await mountApp()
    await wrapper.find('[role=dialog] input').setValue('Léa')
    await wrapper.find('[role=dialog] form').trigger('submit')
    const { useSettingsStore } = await import('../src/stores/settings.js')
    useSettingsStore().setColor('#db2777')
    await wrapper.vm.$nextTick()
    expect(document.documentElement.style.getPropertyValue('--color-primary')).toBe('#db2777')
  })

  it('keeps a styleguide demo color inside its own screen', async () => {
    document.documentElement.style.setProperty('--color-primary', '#3b2fc9')
    const { pinia } = setupApp()
    const { STORAGE, createMemoryStorage } = await import('../src/stores/storage.js')
    const router = createAppRouter('memory')
    router.push('/')
    await router.isReady()
    const { useSettingsStore } = await import('../src/stores/settings.js')
    const wrapper = mount(App, {
      global: { plugins: [pinia, router], provide: { setLocale: () => {}, [STORAGE]: createMemoryStorage() } },
    })
    useSettingsStore().setColor('#db2777')
    await flushPromises()
    expect(document.documentElement.style.getPropertyValue('--color-primary')).toBe('#3b2fc9')
    expect(wrapper.attributes('style')).toContain('--color-primary: #db2777')
  })
})
