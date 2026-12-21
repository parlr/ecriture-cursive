<script setup>
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import BaseButton from '@/components/atoms/BaseButton.vue'
import BaseRange from '@/components/atoms/BaseRange.vue'
import SegmentedControl from '@/components/atoms/SegmentedControl.vue'
import CharacterPicker from '@/components/molecules/CharacterPicker.vue'
import FontPicker from '@/components/molecules/FontPicker.vue'
import { MAX_THRESHOLD, MIN_THRESHOLD } from '@/domain/threshold.js'
import { useSettingsStore } from '@/stores/settings.js'
import { useUsersStore } from '@/stores/users.js'

const settings = useSettingsStore()
const { characters, groups, font } = storeToRefs(settings)
const users = useUsersStore()
const { current } = storeToRefs(users)

const order = computed({ get: () => settings.order, set: settings.setOrder })
const threshold = computed({ get: () => settings.threshold, set: settings.setThreshold })
const ORDERS = [
  { value: 'alphabetical', labelKey: 'settings-panel-alphabetical' },
  { value: 'random', labelKey: 'settings-panel-random' },
]
</script>

<template>
  <div class="grid gap-4">
    <section class="rounded-2xl bg-soft p-4">
      <h2 class="mb-2 font-extrabold">{{ $i18n('settings-panel-order') }}</h2>
      <SegmentedControl v-model="order" :options="ORDERS" />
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
        :font="font"
        @use-default="settings.useDefaultFont"
        @use-url="settings.useFontUrl"
        @use-file="settings.useFontFile"
      />
    </section>
    <section v-if="current" class="rounded-2xl bg-soft p-4">
      <h2 class="mb-2 font-extrabold">{{ $i18n('settings-panel-score', current.name) }}</h2>
      <p class="flex flex-wrap items-baseline gap-2">
        <span class="text-3xl font-extrabold text-primary">{{ current.firstTry }} / {{ current.total }}</span>
        <span class="text-sm text-muted">{{ $i18n('settings-panel-score-hint') }}</span>
      </p>
      <BaseButton data-test="reset-score" variant="secondary" label-key="settings-panel-reset" class="mt-2 w-full bg-white" @click="users.resetScore" />
    </section>
  </div>
</template>
