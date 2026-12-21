import { createPinia } from 'pinia'
import { createApp } from 'vue'
import { createI18n } from 'vue-banana-i18n'
import en from '../../i18n/en.json'
import fr from '../../i18n/fr.json'
import { createAppRouter } from '../router.js'
import { STORAGE, createMemoryStorage } from '../stores/storage.js'

/**
 * A separate app that shows one component with demo data, for the styleguide.
 * It keeps its data in memory, so the device's real children and scores stay untouched.
 * `seed` holds the stored state by key ('users', 'settings'), as the stores save it.
 */
export async function createDemoApp(component, { seed = {}, route = '/', locale = 'fr', props = {} } = {}) {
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
