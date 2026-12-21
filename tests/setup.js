import { config } from '@vue/test-utils'

// Components show message keys in tests: assertions do not depend on translations.
config.global.mocks = {
  $i18n: (key, ...params) => (params.length ? `${key}(${params.join(',')})` : key),
}
