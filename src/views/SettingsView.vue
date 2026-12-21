<script setup>
import SettingsPanel from '@/components/organisms/SettingsPanel.vue'
</script>

<template>
  <div class="mx-auto w-full max-w-xl overflow-y-auto p-4">
    <h1 class="mb-4 text-3xl font-extrabold">{{ $i18n('settings-view-title') }}</h1>
    <SettingsPanel />
  </div>
</template>
