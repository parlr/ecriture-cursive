<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { createDemoApp } from './createDemoApp.js'

const props = defineProps({
  component: { type: Object, required: true },
  seed: { type: Object, default: () => ({}) },
  route: { type: String, default: '/' },
  locale: { type: String, default: 'fr' },
  componentProps: { type: Object, default: () => ({}) },
})
const host = ref(null)
let demo = null
let removed = false

onMounted(async () => {
  const app = await createDemoApp(props.component, {
    seed: props.seed,
    route: props.route,
    locale: props.locale,
    props: props.componentProps,
  })
  if (removed) return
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
    :aria-label="component.__name ?? component.name"
    class="relative h-[640px] w-full max-w-[360px] translate-z-0 overflow-hidden rounded-[2rem] border-[10px] border-ink bg-white text-ink shadow-xl"
  >
    <!-- translate-z-0 makes the frame the box of fixed dialogs, so they stay inside the phone. -->
    <div ref="host" class="flex h-full flex-col overflow-y-auto" />
  </div>
</template>
