<script setup>
import { storeToRefs } from 'pinia'
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import IconButton from '@/components/atoms/IconButton.vue'
import ScorePill from '@/components/atoms/ScorePill.vue'
import UserAvatar from '@/components/atoms/UserAvatar.vue'
import { useUsersStore } from '@/stores/users.js'
import UserDialog from './UserDialog.vue'

const { current } = storeToRefs(useUsersStore())
const router = useRouter()
const route = useRoute()
const dialogOpen = ref(false)
</script>

<template>
  <header class="flex items-center gap-2 bg-primary px-3 py-2 text-white">
    <IconButton
      v-if="route.name !== 'practice'"
      icon="back"
      label-key="top-bar-practice"
      @click="router.push({ name: 'practice' })"
    />
    <button
      v-if="current"
      type="button"
      data-test="user-menu"
      aria-haspopup="dialog"
      :aria-expanded="String(dialogOpen)"
      class="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-xl px-1 text-left font-extrabold focus-visible:outline-3 focus-visible:outline-accent"
      @click="dialogOpen = true"
    >
      <UserAvatar :name="current.name" tone="glass" />
      <span class="truncate">{{ current.name }}</span>
      <span aria-hidden="true" class="text-xs opacity-80">▾</span>
    </button>
    <span v-else class="flex-1" />
    <ScorePill v-if="current" :first-try="current.firstTry" :total="current.total" />
    <IconButton icon="trophy" label-key="top-bar-leaderboard" @click="router.push({ name: 'leaderboard' })" />
    <IconButton icon="gear" label-key="top-bar-settings" @click="router.push({ name: 'settings' })" />
    <UserDialog v-if="dialogOpen" @close="dialogOpen = false" />
  </header>
</template>
