import 'vue'

declare module 'vue' {
  interface ComponentCustomProperties {
    /** Translates a message key of `i18n/*.json`, provided by vue-banana-i18n. */
    $i18n: (key: string, ...params: unknown[]) => string
  }
}

declare global {
  interface ImportMetaEnv {
    /** The folder of a pull request preview, such as "pr-28"; empty in the real app. */
    readonly VITE_PREVIEW?: string
  }
}
