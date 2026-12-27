<script setup>
import { storeToRefs } from 'pinia'
import AppFooter from '@/components/molecules/AppFooter.vue'
import SettingsPanel from '@/components/organisms/SettingsPanel.vue'
import { possessive } from '@/domain/names.js'
import { useSettingsStore } from '@/stores/settings.js'
import { useUsersStore } from '@/stores/users.js'
import { version } from '../../package.json'

const { current } = storeToRefs(useUsersStore())
const { activeLocale } = storeToRefs(useSettingsStore())
</script>

<template>
  <div class="mx-auto w-full max-w-xl overflow-y-auto p-4">
    <h1 class="mb-4 text-3xl font-extrabold">
      {{ current ? $i18n('settings-view-title-user', possessive(current.name, activeLocale)) : $i18n('settings-view-title') }}
    </h1>
    <SettingsPanel />
    <AppFooter :version="version" class="mt-4" />
  </div>
</template>
