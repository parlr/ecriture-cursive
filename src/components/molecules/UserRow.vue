<script setup>
import { ref } from 'vue'
import IconButton from '@/components/atoms/IconButton.vue'
import ScorePill from '@/components/atoms/ScorePill.vue'
import UserAvatar from '@/components/atoms/UserAvatar.vue'
import NameForm from './NameForm.vue'

const props = defineProps({
  user: { type: Object, required: true },
  current: { type: Boolean, required: true },
})
const emit = defineEmits(['select', 'rename'])
const editing = ref(false)

function rename(name) {
  emit('rename', name)
  editing.value = false
}
</script>

<template>
  <li
    class="flex items-center gap-2 rounded-xl border-2 p-2"
    :class="current ? 'border-primary bg-soft' : 'border-line'"
  >
    <NameForm
      v-if="editing"
      class="flex-1"
      submit-key="user-row-save"
      :initial-name="props.user.name"
      @submit="rename"
    />
    <template v-else>
      <button
        type="button"
        data-test="select"
        :aria-current="current ? 'true' : undefined"
        class="flex min-h-11 flex-1 cursor-pointer items-center gap-2 text-left font-bold focus-visible:outline-3 focus-visible:outline-accent"
        @click="emit('select', user.id)"
      >
        <UserAvatar :name="user.name" />
        <span class="flex-1 truncate">{{ user.name }}</span>
        <ScorePill :first-try="user.firstTry" :total="user.total" class="bg-transparent" />
      </button>
      <IconButton
        v-if="current"
        data-test="rename"
        icon="pencil"
        label-key="user-row-rename"
        class="bg-white text-primary"
        @click="editing = true"
      />
    </template>
  </li>
</template>
