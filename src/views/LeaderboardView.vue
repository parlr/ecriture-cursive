<script setup lang="ts">
import LeaderboardBoard from '@/components/organisms/LeaderboardBoard.vue'
</script>

<template>
  <div class="mx-auto w-full max-w-xl overflow-y-auto p-4">
    <h1 class="mb-4 text-3xl font-extrabold">{{ $i18n('leaderboard-view-title') }}</h1>
    <LeaderboardBoard />
  </div>
</template>
