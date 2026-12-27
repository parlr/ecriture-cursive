<script setup lang="ts">
import { computed } from 'vue'
import ToggleGroup from '@/components/atoms/ToggleGroup.vue'
import { type CharacterGroup, PRIMARY_GROUPS, SECONDARY_GROUPS } from '@/domain/characters.ts'

const props = defineProps<{
  characters: string
  /** Which groups are whole in `characters`. */
  groups: Record<CharacterGroup, boolean>
}>()
const emit = defineEmits<{
  'toggle-group': [group: CharacterGroup, enabled: boolean]
  'update:characters': [characters: string]
}>()

const toOption = (group: CharacterGroup) => ({ value: group, labelKey: `character-picker-${group}` })
const PRIMARY_OPTIONS = PRIMARY_GROUPS.map(toOption)
const SECONDARY_OPTIONS = SECONDARY_GROUPS.map(toOption)
const pressed = computed(() => [...PRIMARY_GROUPS, ...SECONDARY_GROUPS].filter((group) => props.groups[group]))
const toggle = (group: CharacterGroup, isOn: boolean) => emit('toggle-group', group, isOn)
</script>

<template>
  <div class="grid gap-2">
    <ToggleGroup label-key="settings-panel-characters" :options="PRIMARY_OPTIONS" :pressed="pressed" @toggle="toggle" />
    <ToggleGroup
      label-key="character-picker-scripts"
      tone="secondary"
      :options="SECONDARY_OPTIONS"
      :pressed="pressed"
      @toggle="toggle"
    />
    <textarea
      :value="characters"
      rows="3"
      :aria-label="$i18n('character-picker-list')"
      class="w-full rounded-xl border-2 border-line bg-white p-3 text-base tracking-wide text-ink focus-visible:outline-3 focus-visible:outline-accent"
      @input="emit('update:characters', ($event.target as HTMLTextAreaElement).value)"
    />
    <p class="text-sm text-muted">{{ $i18n('character-picker-hint') }}</p>
  </div>
</template>
