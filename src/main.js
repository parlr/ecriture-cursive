import { createPinia } from 'pinia'
import { createApp } from 'vue'
import { createI18n } from 'vue-banana-i18n'
import en from '../i18n/en.json'
import fr from '../i18n/fr.json'
import App from './App.vue'
import { createAppRouter } from './router.js'
import './main.css'

const locale = navigator.language?.startsWith('en') ? 'en' : 'fr'
document.documentElement.lang = locale
document.title = locale === 'en' ? en['app-title'] : fr['app-title']

createApp(App)
  .use(createPinia())
  .use(createAppRouter())
  .use(createI18n({ locale, messages: { fr, en } }))
  .mount('#app')
