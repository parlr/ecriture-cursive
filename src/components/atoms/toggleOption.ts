import type { IconName } from './icons.ts'

/** One button of a ToggleGroup, with a translated label or one in its own language. */
export type ToggleOption<Value extends string = string> = {
  value: Value
  icon?: IconName
  emoji?: string
  lang?: string
} & ({ labelKey: string; label?: undefined } | { label: string; labelKey?: undefined })
