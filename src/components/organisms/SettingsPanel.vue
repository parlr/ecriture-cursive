<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, watch } from 'vue'
import BaseButton from '@/components/atoms/BaseButton.vue'
import BaseRange from '@/components/atoms/BaseRange.vue'
import ColorSwatches from '@/components/atoms/ColorSwatches.vue'
import FontPreview from '@/components/atoms/FontPreview.vue'
import LocaleToggle from '@/components/atoms/LocaleToggle.vue'
import ToggleGroup from '@/components/atoms/ToggleGroup.vue'
import UserAvatar from '@/components/atoms/UserAvatar.vue'
import CharacterPicker from '@/components/molecules/CharacterPicker.vue'
import FontPicker from '@/components/molecules/FontPicker.vue'
import NameForm from '@/components/molecules/NameForm.vue'
import { useFontTrial } from '@/composables/useFontTrial.ts'
import type { CharacterOrder } from '@/domain/characters.ts'
import { THEME_COLORS } from '@/domain/colors.ts'
import { previewFontUrls } from '@/domain/fonts.ts'
import { LOCALES } from '@/domain/locales.ts'
import { MAX_THRESHOLD, MIN_THRESHOLD } from '@/domain/threshold.ts'
import { useSettingsStore } from '@/stores/settings.ts'
import { useUsersStore } from '@/stores/users.ts'

const settings = useSettingsStore()
const { characters, groups, font, fontAddress } = storeToRefs(settings)
const users = useUsersStore()
const { current } = storeToRefs(users)

const order = computed({ get: () => settings.order, set: settings.setOrder })
const threshold = computed({ get: () => settings.threshold, set: settings.setThreshold })
const color = computed({ get: () => settings.color, set: settings.setColor })
const locale = computed({ get: () => settings.activeLocale, set: settings.setLocale })

// A custom font is tried here first, so a wrong address never reaches practice.
const previewFonts = computed(() => previewFontUrls(font.value))
const { isLoading, hasFailed, tryThen, cancel } = useFontTrial()
const useFontUrl = (url: string) => tryThen(url.trim(), () => settings.useFontUrl(url))
function useDefaultFont() {
  cancel()
  settings.useDefaultFont()
}
watch(() => current.value?.id, cancel)

const ORDERS: { value: CharacterOrder; labelKey: string }[] = [
  { value: 'alphabetical', labelKey: 'settings-panel-alphabetical' },
  { value: 'random', labelKey: 'settings-panel-random' },
]
</script>

<template>
  <div class="grid grid-cols-1 gap-4">
    <p v-if="current" class="flex items-center gap-2 px-1 text-sm text-muted">
      <UserAvatar :name="current.name" tone="muted" size="sm" />
      <span data-test="scope">{{ $i18n('settings-panel-scope', current.name) }}</span>
    </p>
    <section v-if="current" class="rounded-2xl bg-soft p-4">
      <h2 class="mb-2 font-extrabold">{{ $i18n('settings-panel-name') }}</h2>
      <NameForm
        :key="current.id"
        data-test="rename"
        submit-key="settings-panel-name-save"
        :initial-name="current.name"
        @submit="users.renameCurrent"
      />
    </section>
    <section class="rounded-2xl bg-soft p-4">
      <h2 class="mb-2 font-extrabold">{{ $i18n('settings-panel-order') }}</h2>
      <ToggleGroup label-key="settings-panel-order" :options="ORDERS" :pressed="[order]" @toggle="order = $event" />
    </section>
    <section class="rounded-2xl bg-soft p-4">
      <h2 class="mb-2 font-extrabold">{{ $i18n('settings-panel-threshold') }}</h2>
      <BaseRange v-model="threshold" label-key="settings-panel-threshold" :min="MIN_THRESHOLD" :max="MAX_THRESHOLD" />
      <p class="text-sm text-muted">{{ $i18n('settings-panel-threshold-hint', MIN_THRESHOLD, MAX_THRESHOLD) }}</p>
    </section>
    <section class="rounded-2xl bg-soft p-4">
      <h2 class="mb-2 font-extrabold">{{ $i18n('settings-panel-characters') }}</h2>
      <CharacterPicker
        :characters="characters"
        :groups="groups"
        @toggle-group="settings.toggleGroup"
        @update:characters="settings.setCharacters"
      />
    </section>
    <section class="rounded-2xl bg-soft p-4">
      <h2 class="mb-2 font-extrabold">{{ $i18n('settings-panel-font') }}</h2>
      <FontPicker
        :source="font.source"
        :address="fontAddress"
        @use-default="useDefaultFont"
        @use-url="useFontUrl"
      />
      <FontPreview
        :key="current?.id"
        data-test="font-preview"
        class="mt-3"
        :fonts="previewFonts"
        :characters="characters"
        :is-loading="isLoading"
        :has-failed="hasFailed"
      />
    </section>
    <section class="rounded-2xl bg-soft p-4">
      <h2 class="mb-2 font-extrabold">{{ $i18n('settings-panel-color') }}</h2>
      <ColorSwatches v-model="color" :colors="THEME_COLORS" />
    </section>
    <section class="rounded-2xl bg-soft p-4">
      <h2 class="mb-2 font-extrabold">{{ $i18n('locale-select-label') }}</h2>
      <LocaleToggle v-model="locale" :locales="LOCALES" />
    </section>
    <section v-if="current" class="rounded-2xl bg-soft p-4">
      <h2 class="mb-2 font-extrabold">{{ $i18n('settings-panel-score', current.name) }}</h2>
      <p class="flex flex-wrap items-baseline gap-2">
        <span class="text-3xl font-extrabold text-primary">{{ current.firstTry }} / {{ current.total }}</span>
        <span class="text-sm text-muted">{{ $i18n('settings-panel-score-hint') }}</span>
      </p>
      <BaseButton data-test="reset-score" variant="secondary" label-key="settings-panel-reset" class="mt-2 w-full" @click="users.resetScore" />
    </section>
  </div>
</template>
