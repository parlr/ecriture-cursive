<script setup>
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import LocaleSelect from '@/components/atoms/LocaleSelect.vue'
import NameForm from '@/components/molecules/NameForm.vue'
import { LOCALES } from '@/domain/locales.js'
import { useSettingsStore } from '@/stores/settings.js'
import { useUsersStore } from '@/stores/users.js'

const store = useUsersStore()
const { hasUser } = storeToRefs(store)
const settings = useSettingsStore()
const locale = computed({ get: () => settings.activeLocale, set: settings.setLocale })
</script>

<template>
  <div v-if="!hasUser" class="fixed inset-0 z-30 grid place-items-center bg-ink/60 p-4">
    <div role="dialog" aria-modal="true" aria-labelledby="welcome-title" class="grid w-full max-w-md gap-3 rounded-2xl bg-white p-5 text-ink">
      <div class="flex items-center gap-2">
        <span class="flex-1 text-sm text-muted">{{ $i18n('locale-select-label') }}</span>
        <LocaleSelect v-model="locale" :locales="LOCALES" />
      </div>
      <h2 id="welcome-title" class="text-2xl font-extrabold">{{ $i18n('welcome-dialog-title') }}</h2>
      <NameForm submit-key="welcome-dialog-start" @submit="store.addUser" />
      <p class="text-sm text-muted">{{ $i18n('welcome-dialog-privacy') }}</p>
    </div>
  </div>
</template>
