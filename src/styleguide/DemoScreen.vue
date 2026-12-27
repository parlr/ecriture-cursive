<script setup lang="ts">
import { type App, type Component, computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { LocaleCode } from '@/domain/locales.ts'
import { type DemoSeed, createDemoApp } from './createDemoApp.ts'

const props = withDefaults(
  defineProps<{
    component: Component
    seed?: DemoSeed
    route?: string
    locale?: LocaleCode
    componentProps?: Record<string, unknown>
  }>(),
  { seed: () => ({}), route: '/', locale: 'fr', componentProps: () => ({}) },
)
// The name that the Vue compiler takes from the file.
const name = computed(() => (props.component as { __name?: string }).__name ?? props.component.name)
const host = ref<HTMLElement | null>(null)
let demo: App | null = null
let removed = false

onMounted(async () => {
  const app = await createDemoApp(props.component, {
    seed: props.seed,
    route: props.route,
    locale: props.locale,
    props: props.componentProps,
  })
  if (removed || !host.value) return
  demo = app
  demo.mount(host.value)
})
onBeforeUnmount(() => {
  removed = true
  demo?.unmount()
})
</script>

<template>
  <div
    :aria-label="name"
    class="relative h-[640px] w-full max-w-[360px] translate-z-0 overflow-hidden rounded-[2rem] border-[10px] border-ink bg-white text-ink shadow-xl"
  >
    <!-- translate-z-0 makes the frame the box of fixed dialogs, so they stay inside the phone. -->
    <div ref="host" class="flex h-full flex-col overflow-y-auto" />
  </div>
</template>
