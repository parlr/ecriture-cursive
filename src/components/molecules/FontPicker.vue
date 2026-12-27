<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import BaseButton from '@/components/atoms/BaseButton.vue'
import BaseInput from '@/components/atoms/BaseInput.vue'
import ToggleGroup from '@/components/atoms/ToggleGroup.vue'
import type { ToggleOption } from '@/components/atoms/toggleOption.ts'
import type { SavedFont } from '@/domain/fonts.ts'

type FontSource = SavedFont['source']

const props = withDefaults(
  defineProps<{
    source: FontSource
    /** The last web address, which comes back in one tap while the default font is used. */
    address?: string
  }>(),
  { address: '' },
)
const emit = defineEmits<{ 'use-default': []; 'use-url': [address: string] }>()

const SOURCES: ToggleOption<FontSource>[] = [
  { value: 'default', labelKey: 'font-picker-default', icon: 'signature' },
  { value: 'url', labelKey: 'font-picker-url', icon: 'web' },
]

const typedAddress = ref('')
// The field also shows before any address is saved, while the previous font stays in use.
const isAskingAddress = ref(false)
const showsAddress = computed(() => isAskingAddress.value || props.source === 'url')

// The font changes from outside too, such as when another child is chosen.
watch(
  () => [props.source, props.address],
  () => {
    typedAddress.value = props.address
    isAskingAddress.value = false
  },
  { immediate: true },
)

function pick(source: FontSource) {
  isAskingAddress.value = source === 'url'
  if (source === 'url') applyAddress()
  else emit('use-default')
}

function applyAddress() {
  if (typedAddress.value.trim()) emit('use-url', typedAddress.value)
}
</script>

<template>
  <div class="grid gap-3">
    <ToggleGroup label-key="font-picker-source" :options="SOURCES" :pressed="[source]" @toggle="pick" />
    <form v-if="showsAddress" class="flex gap-2" @submit.prevent="applyAddress">
      <BaseInput v-model="typedAddress" type="url" label-key="font-picker-url-placeholder" />
      <BaseButton type="submit" label-key="font-picker-apply" class="shrink-0" />
    </form>
  </div>
</template>
