<script setup lang="ts">
import { ref } from 'vue'
import BaseButton from '@/components/atoms/BaseButton.vue'
import BaseInput from '@/components/atoms/BaseInput.vue'

const props = withDefaults(defineProps<{ submitKey: string; initialName?: string; clearOnSubmit?: boolean }>(), {
  initialName: '',
})
const emit = defineEmits<{ submit: [name: string] }>()
const name = ref(props.initialName)

function submit() {
  const trimmed = name.value.trim()
  if (!trimmed) return
  emit('submit', trimmed)
  if (props.clearOnSubmit) name.value = ''
}
</script>

<template>
  <form class="flex gap-2" @submit.prevent="submit">
    <BaseInput v-model="name" label-key="name-form-label" autocomplete="off" />
    <BaseButton type="submit" :label-key="submitKey" class="shrink-0" />
  </form>
</template>
