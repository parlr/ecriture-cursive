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
  <!-- Three columns keep the add button in the middle, whatever the name length; ::after draws the rainbow ribbon. -->
  <header class="relative grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 bg-primary px-3 pt-2 pb-3 text-white after:absolute after:inset-x-0 after:bottom-0 after:h-1.5 after:bg-rainbow">
    <div class="flex min-w-0 items-center gap-2">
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
        class="flex min-h-11 min-w-0 cursor-pointer items-center gap-1.5 rounded-xl text-left font-extrabold focus-visible:outline-3 focus-visible:outline-accent"
        @click="openDialog(false)"
      >
        <UserAvatar :name="current.name" tone="glass" size="sm" />
        <span class="truncate">{{ current.name }}</span>
        <ScorePill :first-try="current.firstTry" :total="current.total" compact />
      </button>
    </div>
    <button
      v-if="current"
      type="button"
      aria-haspopup="dialog"
      :aria-label="$i18n('top-bar-add-user')"
      :title="$i18n('top-bar-add-user')"
      class="grid size-11 -translate-y-0.5 cursor-pointer place-items-center rounded-full border-3 border-white bg-accent text-white shadow-raised-accent transition active:translate-y-0.5 active:shadow-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white"
      @click="openDialog(true)"
    >
      <component :is="ICONS.plus" :size="26" :stroke-width="3" aria-hidden="true" />
    </button>
    <span v-else />
    <div class="flex items-center justify-end gap-2">
      <IconButton
        icon="trophy"
        label-key="top-bar-leaderboard"
        class="bg-gold! text-ink"
        @click="router.push({ name: 'leaderboard' })"
      />
      <IconButton icon="gear" label-key="top-bar-settings" @click="router.push({ name: 'settings' })" />
    </div>
    <UserDialog v-if="dialogOpen" :adding="adding" @close="dialogOpen = false" />
  </header>
</template>
