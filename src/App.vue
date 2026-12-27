<script setup lang="ts">
import { computed, getCurrentInstance, inject, watch } from 'vue'
import TopBar from '@/components/organisms/TopBar.vue'
import WelcomeDialog from '@/components/organisms/WelcomeDialog.vue'
import type { LocaleCode } from '@/domain/locales.ts'
import { useSettingsStore } from '@/stores/settings.ts'
import { STORAGE } from '@/stores/storage.ts'

const settings = useSettingsStore()
const setLocale = inject<(locale: LocaleCode) => void>('setLocale', () => {})
const translate = getCurrentInstance()!.appContext.config.globalProperties.$i18n

watch(
  () => settings.activeLocale,
  (locale) => {
    setLocale(locale)
    document.documentElement.lang = locale
    if (translate) document.title = translate('app-title')
  },
  { immediate: true },
)

// The current child's color paints the interface. The tints are set here too,
// because a custom property derived on :root does not follow an override below it.
const theme = computed(() => ({
  '--color-primary': settings.color,
  '--color-soft': `color-mix(in srgb, ${settings.color} 7%, white)`,
  '--color-line': `color-mix(in srgb, ${settings.color} 20%, white)`,
}))

// Only the real app paints the page around it; a styleguide demo stays in its own screen.
const isDemo = inject(STORAGE, null) !== null
if (!isDemo) {
  watch(
    () => settings.color,
    (color) => {
      document.documentElement.style.setProperty('--color-primary', color)
      document.querySelector('meta[name=theme-color]')?.setAttribute('content', color)
    },
    { immediate: true },
  )
}
</script>

<template>
  <div class="flex h-full flex-col bg-paper text-ink" :style="theme">
    <TopBar />
    <main class="flex min-h-0 flex-1 flex-col">
      <!-- The practice screen stays alive, so the child finds the drawing again after another screen. -->
      <RouterView v-slot="{ Component }">
        <KeepAlive include="PracticeView">
          <component :is="Component" />
        </KeepAlive>
      </RouterView>
    </main>
    <WelcomeDialog />
  </div>
</template>
