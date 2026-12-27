<script setup>
import { computed, ref, watch } from 'vue'
import BaseButton from '@/components/atoms/BaseButton.vue'
import BaseInput from '@/components/atoms/BaseInput.vue'
import ToggleChip from '@/components/atoms/ToggleChip.vue'

const props = defineProps({
  source: { type: String, required: true, validator: (s) => ['default', 'url'].includes(s) },
  // The last web address, which comes back in one tap while the default font is used.
  address: { type: String, default: '' },
})
const emit = defineEmits(['use-default', 'use-url'])

const SOURCES = [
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

function pick(source) {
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
    <div role="group" :aria-label="$i18n('font-picker-source')" class="flex flex-wrap gap-2">
      <ToggleChip
        v-for="option in SOURCES"
        :key="option.value"
        :label-key="option.labelKey"
        :icon="option.icon"
        :pressed="source === option.value"
        @toggle="pick(option.value)"
      />
    </div>
    <form v-if="showsAddress" class="flex gap-2" @submit.prevent="applyAddress">
      <BaseInput v-model="typedAddress" type="url" label-key="font-picker-url-placeholder" />
      <BaseButton type="submit" label-key="font-picker-apply" class="shrink-0" />
    </form>
  </div>
</template>
