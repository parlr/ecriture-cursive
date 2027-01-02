<script setup lang="ts">
import type { RouteLocationNamedRaw } from 'vue-router'
import { BUTTON_VARIANTS, type ButtonVariant } from './buttonVariants.ts'
import { ICONS, type IconName } from './icons.ts'

// A link that looks like BaseButton. A web address opens in a new tab, a route in the app.
withDefaults(
  defineProps<{
    to: string | RouteLocationNamedRaw
    labelKey: string
    hintKey?: string
    icon: IconName
    variant?: ButtonVariant
  }>(),
  { variant: 'primary' },
)
</script>

<template>
  <component
    :is="typeof to === 'string' ? 'a' : 'RouterLink'"
    v-bind="typeof to === 'string' ? { href: to, target: '_blank', rel: 'noopener' } : { to }"
    class="flex min-h-11 items-center justify-center gap-3 rounded-xl px-4 py-2 font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent active:translate-y-1 active:shadow-none"
    :class="BUTTON_VARIANTS[variant]"
  >
    <component :is="ICONS[icon]" :size="24" :stroke-width="2.5" class="shrink-0" aria-hidden="true" />
    <span>
      {{ $i18n(labelKey) }}
      <span v-if="hintKey" class="block text-sm font-semibold">{{ $i18n(hintKey) }}</span>
    </span>
  </component>
</template>
