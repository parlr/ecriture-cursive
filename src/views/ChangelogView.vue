<script setup lang="ts">
const entries = [
  {
    date: '2027-01-02',
    version: '0.17.1',
    textKey: 'changelog-view-entry-0-17-1',
    type: 'fix',
    scope: 'settings',
  },
  {
    date: '2027-01-02',
    version: '0.17.0',
    textKey: 'changelog-view-entry-0-17-0',
    type: 'feat',
    scope: 'support',
  },
  {
    date: '2026-12-27',
    version: '0.16.1',
    textKey: 'changelog-view-entry-0-16-1',
    type: 'fix',
    scope: 'practice',
  },
  {
    date: '2026-12-27',
    version: '0.16.0',
    textKey: 'changelog-view-entry-0-16-0',
    type: 'feat',
    scope: 'settings',
  },
  {
    date: '2026-12-27',
    version: '0.15.0',
    textKey: 'changelog-view-entry-0-15-0',
    type: 'feat',
    scope: 'settings',
  },
  {
    date: '2026-12-27',
    version: '0.14.0',
    textKey: 'changelog-view-entry-0-14-0',
    type: 'feat',
    scope: 'settings',
  },
  {
    date: '2026-12-27',
    version: '0.13.2',
    textKey: 'changelog-view-entry-0-13-2',
    type: 'fix',
    scope: 'practice',
  },
  {
    date: '2026-12-25',
    version: '0.13.1',
    textKey: 'changelog-view-entry-0-13-1',
    type: 'fix',
    scope: 'practice',
  },
  {
    date: '2026-12-25',
    version: '0.13.0',
    textKey: 'changelog-view-entry-0-13-0',
    type: 'feat',
    scope: 'practice',
  },
  {
    date: '2026-12-24',
    version: '0.12.0',
    textKey: 'changelog-view-entry-0-12-0',
    type: 'feat',
    scope: 'characters',
  },
  {
    date: '2026-12-24',
    version: '0.11.0',
    textKey: 'changelog-view-entry-0-11-0',
    type: 'feat',
    scope: 'practice',
  },
  {
    date: '2026-12-23',
    version: '0.10.0',
    textKey: 'changelog-view-entry-0-10-0',
    type: 'feat',
    scope: 'practice',
  },
  {
    date: '2026-12-23',
    version: '0.9.1',
    textKey: 'changelog-view-entry-0-9-1',
    type: 'fix',
    scope: 'practice',
  },
  {
    date: '2026-12-23',
    version: '0.9.0',
    textKey: 'changelog-view-entry-0-9-0',
    type: 'feat',
    scope: 'practice',
  },
  {
    date: '2026-12-23',
    version: '0.8.0',
    textKey: 'changelog-view-entry-0-8-0',
    type: 'feat',
    scope: 'practice',
  },
  {
    date: '2026-12-22',
    version: '0.7.0',
    textKey: 'changelog-view-entry-0-7-0',
    type: 'feat',
    scope: 'ui',
  },
  {
    date: '2026-12-21',
    version: '0.6.0',
    textKey: 'changelog-view-entry-0-6-0',
    type: 'feat',
    scope: 'users',
  },
  {
    date: '2026-12-21',
    version: '0.5.0',
    textKey: 'changelog-view-entry-0-5-0',
    type: 'feat',
    scope: 'settings',
  },
  {
    date: '2026-12-21',
    version: '0.4.0',
    textKey: 'changelog-view-entry-0-4-0',
    type: 'feat',
    scope: 'practice',
  },
  {
    date: '2026-12-21',
    version: '0.3.0',
    textKey: 'changelog-view-entry-0-3-0',
    type: 'feat',
    scope: 'practice',
  },
  {
    date: '2026-12-21',
    version: '0.2.0',
    textKey: 'changelog-view-entry-0-2-0',
    type: 'feat',
    scope: 'practice',
  },
  {
    date: '2026-12-21',
    version: '0.1.0',
    textKey: 'changelog-view-entry-0-1-0',
    type: 'feat',
    scope: 'practice',
  },
]
</script>

<template>
  <div class="mx-auto w-full max-w-xl overflow-y-auto p-4">
    <h1 class="mb-4 text-3xl font-extrabold">{{ $i18n('changelog-view-title') }}</h1>
    <ol class="grid gap-3">
      <li v-for="entry in entries" :key="entry.version" class="rounded-2xl bg-soft p-4">
        <p class="text-sm text-muted">{{ entry.version }} · {{ entry.date }}</p>
        <p>{{ $i18n(entry.textKey) }}</p>
      </li>
    </ol>
  </div>
</template>
