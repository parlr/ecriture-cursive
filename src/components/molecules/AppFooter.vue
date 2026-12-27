<script setup>
defineProps({
  version: { type: String, required: true },
})

const AUTHOR_URL = 'https://github.com/edouard-lopez'
const LINK =
  'inline-flex min-h-11 items-center rounded-xl px-2 underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent'
</script>

<template>
  <footer class="flex flex-wrap justify-center gap-x-4 text-sm text-muted">
    <RouterLink :to="{ name: 'changelog' }" :class="LINK">{{ $i18n('app-footer-version', version) }}</RouterLink>
    <a :href="AUTHOR_URL" target="_blank" rel="noopener" :class="LINK">{{ $i18n('app-footer-author') }}</a>
  </footer>
</template>
