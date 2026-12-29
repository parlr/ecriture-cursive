import '@testing-library/jest-dom/vitest'
import { cleanup, configure } from '@testing-library/vue'
import { config } from '@vue/test-utils'
import { afterEach } from 'vitest'

// Components show message keys in tests: assertions do not depend on translations.
// Testing Library renders with Vue Test Utils, so this global config applies to `render` too.
config.global.plugins = [
  (app) => {
    app.config.globalProperties.$i18n = (key, ...params) => (params.length ? `${key}(${params.join(',')})` : key)
  },
]

// The components already mark what tests need with `data-test`.
configure({ testIdAttribute: 'data-test' })

// Vitest has no global afterEach here, so Testing Library cannot unmount by itself.
afterEach(cleanup)
