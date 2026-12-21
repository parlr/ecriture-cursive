<script setup>
import { getCurrentInstance, inject, watch } from 'vue'
import TopBar from '@/components/organisms/TopBar.vue'
import WelcomeDialog from '@/components/organisms/WelcomeDialog.vue'
import { useSettingsStore } from '@/stores/settings.js'

const settings = useSettingsStore()
const setLocale = inject('setLocale', () => {})
const translate = getCurrentInstance().appContext.config.globalProperties.$i18n

watch(
  () => settings.activeLocale,
  (locale) => {
    setLocale(locale)
    document.documentElement.lang = locale
    if (translate) document.title = translate('app-title')
  },
  { immediate: true },
)

// The current child's color paints the interface; lighter tints derive from it in main.css.
watch(
  () => settings.color,
  (color) => {
    document.documentElement.style.setProperty('--color-primary', color)
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', color)
  },
  { immediate: true },
)
</script>

<template>
  <div class="flex h-full flex-col bg-white text-ink">
    <TopBar />
    <main class="flex min-h-0 flex-1 flex-col">
      <RouterView />
    </main>
    <WelcomeDialog />
  </div>
</template>
