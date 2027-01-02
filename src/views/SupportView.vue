<script setup lang="ts">
import LinkButton from '@/components/atoms/LinkButton.vue'

const KOFI_URL = 'https://ko-fi.com/edouard_lopez'
const GITHUB_SPONSORS_URL = 'https://github.com/sponsors/edouard-lopez'
</script>

<template>
  <div class="mx-auto w-full max-w-xl overflow-y-auto p-4">
    <h1 class="mb-4 text-3xl font-extrabold">{{ $i18n('support-view-title') }}</h1>
    <section class="grid gap-4 rounded-2xl bg-soft p-4">
      <p>{{ $i18n('support-view-text') }}</p>
      <LinkButton :to="KOFI_URL" icon="coffee" label-key="support-view-kofi" hint-key="support-view-kofi-hint" />
      <LinkButton
        :to="GITHUB_SPONSORS_URL"
        icon="heart"
        variant="secondary"
        label-key="support-view-github"
        hint-key="support-view-github-hint"
      />
    </section>
  </div>
</template>
