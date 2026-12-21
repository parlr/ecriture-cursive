<script setup>
import { storeToRefs } from 'pinia'
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import IconButton from '@/components/atoms/IconButton.vue'
import { ICONS } from '@/components/atoms/icons.js'
import ScorePill from '@/components/atoms/ScorePill.vue'
import UserAvatar from '@/components/atoms/UserAvatar.vue'
import { useUsersStore } from '@/stores/users.js'
import UserDialog from './UserDialog.vue'

const { current } = storeToRefs(useUsersStore())
const router = useRouter()
const route = useRoute()
const dialogOpen = ref(false)
const adding = ref(false)

function openDialog(toAdd) {
  adding.value = toAdd
  dialogOpen.value = true
}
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
      @click="openDialog(false)"
    >
      <UserAvatar :name="current.name" tone="glass" />
      <span class="truncate">{{ current.name }}</span>
    </button>
    <span v-else class="flex-1" />
    <button
      v-if="current"
      type="button"
      aria-haspopup="dialog"
      :aria-label="$i18n('top-bar-add-user')"
      :title="$i18n('top-bar-add-user')"
      class="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl bg-white text-primary shadow-raised-dark transition active:translate-y-0.5 active:shadow-none focus-visible:outline-3 focus-visible:outline-accent"
      @click="openDialog(true)"
    >
      <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path :d="ICONS.plus" /></svg>
    </button>
    <ScorePill v-if="current" :first-try="current.firstTry" :total="current.total" />
    <IconButton icon="trophy" label-key="top-bar-leaderboard" @click="router.push({ name: 'leaderboard' })" />
    <IconButton icon="gear" label-key="top-bar-settings" @click="router.push({ name: 'settings' })" />
    <UserDialog v-if="dialogOpen" :adding="adding" @close="dialogOpen = false" />
  </header>
</template>
