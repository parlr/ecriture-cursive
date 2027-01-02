import 'vue'

declare module 'vue' {
  interface ComponentCustomProperties {
    /** Translates a message key of `i18n/*.json`, provided by vue-banana-i18n. */
    $i18n: (key: string, ...params: unknown[]) => string
  }
}

declare global {
  interface ImportMetaEnv {
    /** The name of a pull request preview, such as "39-feat-joined-toggle-buttons"; empty in the real app. */
    readonly VITE_PREVIEW?: string
  }
}
