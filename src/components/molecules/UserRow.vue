<script setup lang="ts">
import { ref } from 'vue'
import IconButton from '@/components/atoms/IconButton.vue'
import { ICONS } from '@/components/atoms/icons.ts'
import ScorePill from '@/components/atoms/ScorePill.vue'
import UserAvatar from '@/components/atoms/UserAvatar.vue'
import type { User } from '@/domain/users.ts'

const props = defineProps<{ user: User; current: boolean }>()
const emit = defineEmits<{ select: [id: string]; settings: [id: string]; delete: [id: string] }>()

// Swiping the row left slides it over a trash button; swiping right hides it again.
const TRASH_WIDTH = 64
const SWIPE_MIN = 40
const open = ref(false)
const offset = ref(0)
let start: { x: number; y: number } | null = null
let swiped = false

function down(event: PointerEvent) {
  start = { x: event.clientX, y: event.clientY }
  swiped = false
}

function move(event: PointerEvent) {
  if (!start) return
  const dx = event.clientX - start.x
  if (Math.abs(dx) < Math.abs(event.clientY - start.y)) return
  const base = open.value ? -TRASH_WIDTH : 0
  offset.value = Math.min(0, Math.max(-TRASH_WIDTH, base + dx))
  if (Math.abs(dx) > 5) swiped = true
}

function up(event: PointerEvent) {
  if (!start) return
  const dx = event.clientX - start.x
  if (dx <= -SWIPE_MIN) open.value = true
  if (dx >= SWIPE_MIN) open.value = false
  offset.value = 0
  start = null
}

function select() {
  if (swiped) {
    swiped = false
    return
  }
  emit('select', props.user.id)
}

const translate = () => (offset.value ? offset.value : open.value ? -TRASH_WIDTH : 0)
</script>

<template>
  <li class="relative overflow-hidden rounded-xl">
    <div class="absolute inset-y-0 right-0 flex w-16 items-stretch">
      <button
        type="button"
        :aria-label="$i18n('user-row-delete')"
        :title="$i18n('user-row-delete')"
        class="grid w-full cursor-pointer place-items-center bg-danger text-white focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-white"
        @focus="open = true"
        @click="emit('delete', user.id)"
      >
        <component :is="ICONS.trash" :size="22" :stroke-width="2.5" aria-hidden="true" />
      </button>
    </div>
    <div
      data-test="swipe"
      :data-open="String(open)"
      class="relative flex touch-pan-y items-center gap-2 rounded-xl border-2 p-2 transition-transform"
      :class="[
        current ? 'border-primary bg-soft' : 'border-line bg-white',
        offset ? 'duration-0' : 'duration-200',
        open || offset ? 'rounded-r-none' : '',
      ]"
      :style="{ transform: `translateX(${translate()}px)` }"
      @pointerdown="down"
      @pointermove="move"
      @pointerup="up"
      @pointercancel="up"
    >
      <button
        type="button"
        data-test="select"
        :aria-current="current ? 'true' : undefined"
        class="flex min-h-11 flex-1 cursor-pointer items-center gap-2 text-left font-bold focus-visible:outline-3 focus-visible:outline-accent"
        @click="select"
      >
        <UserAvatar :name="user.name" />
        <span class="flex-1 truncate">{{ user.name }}</span>
        <ScorePill :first-try="user.firstTry" :total="user.total" class="bg-transparent" />
      </button>
      <IconButton
        icon="gear"
        label-key="user-row-settings"
        tone="white"
        @click="emit('settings', user.id)"
      />
    </div>
  </li>
</template>
