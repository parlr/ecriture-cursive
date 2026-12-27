// vue-banana-i18n ships no types: these cover what the app uses.
declare module 'vue-banana-i18n' {
  import type { Plugin } from 'vue'

  type Messages = Record<string, unknown>
  export function createI18n(options: { locale: string; messages: Record<string, Messages> }): Plugin
}
