import { createPinia } from 'pinia'
import { type Component, createApp } from 'vue'
import { createI18n } from 'vue-banana-i18n'
import en from '../../i18n/en.json'
import fr from '../../i18n/fr.json'
import type { LocaleCode } from '../domain/locales.ts'
import { createAppRouter } from '../router.ts'
import { STORAGE, createMemoryStorage } from '../stores/storage.ts'

/** The stored state by key, as the stores save it. */
export interface DemoSeed {
  users?: object
  settings?: object
}

interface DemoOptions {
  seed?: DemoSeed
  route?: string
  locale?: LocaleCode
  /** Props of the component. */
  props?: Record<string, unknown>
}

/**
 * A separate app that shows one component with demo data, for the styleguide.
 * It keeps its data in memory, so the device's real children and scores stay untouched.
 */
export async function createDemoApp(
  component: Component,
  { seed = {}, route = '/', locale = 'fr', props = {} }: DemoOptions = {},
) {
  const router = createAppRouter('memory')
  router.push(route)
  await router.isReady()
  const storage = createMemoryStorage({ ...seed, settings: { locale, ...seed.settings } })
  return createApp(component, props)
    .provide(STORAGE, storage)
    .use(createPinia())
    .use(router)
    .use(createI18n({ locale, messages: { fr, en } }))
}
