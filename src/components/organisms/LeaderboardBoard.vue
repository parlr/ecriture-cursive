<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import UserAvatar from '@/components/atoms/UserAvatar.vue'
import LeaderboardRow from '@/components/molecules/LeaderboardRow.vue'
import { rankUsers } from '@/domain/ranking.ts'
import { useUsersStore } from '@/stores/users.ts'

const { users, currentId } = storeToRefs(useUsersStore())
const ranked = computed(() => rankUsers(users.value))
// Podium order: second, first, third.
const podium = computed(() =>
  [ranked.value[1], ranked.value[0], ranked.value[2]]
    .map((user, i) => user && { user, rank: [2, 1, 3][i] })
    .filter(Boolean),
)
const STEP_HEIGHT: Record<number, string> = { 1: 'h-16', 2: 'h-11', 3: 'h-7' }
// Gold, silver and bronze steps, under dark ink.
const STEP_COLOR: Record<number, string> = { 1: 'bg-gold', 2: 'bg-silver', 3: 'bg-bronze' }
</script>

<template>
  <p v-if="ranked.length === 0" class="p-6 text-center text-muted">{{ $i18n('leaderboard-empty') }}</p>
  <div v-else class="grid gap-4">
    <div aria-hidden="true" class="flex items-end justify-center gap-2 rounded-2xl bg-primary px-3 pt-4 text-white">
      <div v-for="{ user, rank } in podium" :key="user.id" class="grid w-24 justify-items-center gap-1 text-center text-sm font-extrabold">
        <UserAvatar :name="user.name" :tone="rank === 1 ? 'accent' : 'light'" class="size-10" />
        <span class="max-w-full truncate">{{ user.name }}</span>
        <span class="grid w-full place-items-center rounded-t-xl text-xl text-ink" :class="[STEP_HEIGHT[rank], STEP_COLOR[rank]]">{{ rank }}</span>
      </div>
    </div>
    <ol class="grid gap-2">
      <LeaderboardRow
        v-for="(user, i) in ranked"
        :key="user.id"
        :rank="i + 1"
        :user="user"
        :highlighted="user.id === currentId"
      />
    </ol>
    <p class="text-sm text-muted">{{ $i18n('leaderboard-rule') }}</p>
  </div>
</template>
