import { createPinia } from 'pinia'
import { createApp } from 'vue'
import { createI18n } from 'vue-banana-i18n'
import en from '../i18n/en.json'
import fr from '../i18n/fr.json'
import App from './App.vue'
import { createAppRouter } from './router.js'
import { lockZoom } from './services/zoomLock.js'
import './main.css'

lockZoom()

// App.vue switches the locale to the one in the settings once Pinia is ready.
createApp(App)
  .use(createPinia())
  .use(createAppRouter())
  .use(createI18n({ locale: 'fr', messages: { fr, en } }))
  .mount('#app')
