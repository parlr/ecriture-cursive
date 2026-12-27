<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import BaseButton from '@/components/atoms/BaseButton.vue'
import BaseInput from '@/components/atoms/BaseInput.vue'

const props = defineProps<{ name: string }>()
const emit = defineEmits<{ confirm: []; cancel: [] }>()

// Typing the name makes a deletion deliberate: scores and settings go with it.
const typed = ref('')
const matches = computed(() => typed.value.trim() === props.name)
const form = ref<HTMLFormElement | null>(null)
onMounted(() => form.value?.querySelector('input')?.focus())

function submit() {
  if (matches.value) emit('confirm')
}
</script>

<template>
  <div class="fixed inset-0 z-30 grid place-items-center bg-ink/60 p-4" @click.self="emit('cancel')">
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delete-user-dialog-title"
      aria-describedby="delete-user-dialog-hint"
      class="grid w-full max-w-sm gap-3 rounded-2xl bg-white p-5 text-ink"
    >
      <h2 id="delete-user-dialog-title" class="text-xl font-extrabold">
        {{ $i18n('delete-user-dialog-title', name) }}
      </h2>
      <p id="delete-user-dialog-hint" class="text-sm text-muted">{{ $i18n('delete-user-dialog-hint', name) }}</p>
      <form ref="form" class="grid gap-3" @submit.prevent="submit">
        <BaseInput v-model="typed" label-key="delete-user-dialog-label" autocomplete="off" />
        <div class="grid grid-cols-2 gap-2">
          <BaseButton
            data-test="cancel-delete"
            label-key="delete-user-dialog-cancel"
            variant="secondary"
            @click="emit('cancel')"
          />
          <BaseButton
            data-test="confirm-delete"
            type="submit"
            label-key="delete-user-dialog-confirm"
            variant="danger"
            :disabled="!matches"
          />
        </div>
      </form>
    </div>
  </div>
</template>
