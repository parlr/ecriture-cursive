<script setup>
import ToggleChip from '@/components/atoms/ToggleChip.vue'
import { PRIMARY_GROUPS, SECONDARY_GROUPS } from '@/domain/characters.js'

defineProps({
  characters: { type: String, required: true },
  groups: { type: Object, required: true },
})
const emit = defineEmits(['toggle-group', 'update:characters'])
</script>

<template>
  <div class="grid gap-2">
    <div class="flex flex-wrap gap-2">
      <ToggleChip
        v-for="group in PRIMARY_GROUPS"
        :key="group"
        :label-key="`character-picker-${group}`"
        :pressed="groups[group]"
        @toggle="emit('toggle-group', group, $event)"
      />
    </div>
    <div role="group" :aria-label="$i18n('character-picker-scripts')" class="flex flex-wrap gap-2">
      <ToggleChip
        v-for="group in SECONDARY_GROUPS"
        :key="group"
        tone="secondary"
        :label-key="`character-picker-${group}`"
        :pressed="groups[group]"
        @toggle="emit('toggle-group', group, $event)"
      />
    </div>
    <textarea
      :value="characters"
      rows="3"
      :aria-label="$i18n('character-picker-list')"
      class="w-full rounded-xl border-2 border-line bg-white p-3 text-base tracking-wide text-ink focus-visible:outline-3 focus-visible:outline-accent"
      @input="emit('update:characters', $event.target.value)"
    />
    <p class="text-sm text-muted">{{ $i18n('character-picker-hint') }}</p>
  </div>
</template>
