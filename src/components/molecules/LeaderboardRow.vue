<script setup>
import { computed } from 'vue'
import ProgressBar from '@/components/atoms/ProgressBar.vue'
import { successRate } from '@/domain/ranking.js'

const props = defineProps({
  rank: { type: Number, required: true },
  user: { type: Object, required: true },
  highlighted: { type: Boolean, default: false },
})
const rate = computed(() => successRate(props.user))
</script>

<template>
  <li
    class="grid grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 rounded-xl bg-soft px-3 py-3"
    :class="{ 'outline-2 outline-accent': highlighted }"
  >
    <b class="text-primary">{{ rank }}</b>
    <span class="truncate font-bold">{{ user.name }}</span>
    <span class="text-sm whitespace-nowrap text-muted">{{ user.firstTry }} / {{ user.total }} · {{ Math.round(rate * 100) }} %</span>
    <ProgressBar :value="rate" label-key="leaderboard-row-rate" class="col-span-2 col-start-2 [&>span]:bg-primary" />
  </li>
</template>
