<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import LocaleToggle from '@/components/atoms/LocaleToggle.vue'
import IconButton from '@/components/atoms/IconButton.vue'
import DeleteUserDialog from '@/components/molecules/DeleteUserDialog.vue'
import NameForm from '@/components/molecules/NameForm.vue'
import UserRow from '@/components/molecules/UserRow.vue'
import { LOCALES } from '@/domain/locales.ts'
import type { User } from '@/domain/users.ts'
import { useSettingsStore } from '@/stores/settings.ts'
import { useUsersStore } from '@/stores/users.ts'

const props = defineProps<{
  /** Opened from the "+" button: the new name field gets the focus. */
  adding?: boolean
}>()
const emit = defineEmits<{ close: [] }>()
const store = useUsersStore()
const { users, currentId } = storeToRefs(store)
const settings = useSettingsStore()
const router = useRouter()
const addForm = ref<InstanceType<typeof NameForm> | null>(null)
const deleting = ref<User | null>(null)

const closeOnEscape = (event: KeyboardEvent) => {
  if (event.key !== 'Escape') return
  if (deleting.value) deleting.value = null
  else emit('close')
}
onMounted(async () => {
  window.addEventListener('keydown', closeOnEscape)
  if (!props.adding) return
  await nextTick()
  addForm.value?.$el.querySelector('input')?.focus()
})
onBeforeUnmount(() => window.removeEventListener('keydown', closeOnEscape))

function select(id: string) {
  store.select(id)
  emit('close')
}

function add(name: string) {
  store.addUser(name)
  emit('close')
}

function openSettings(id: string) {
  store.select(id)
  emit('close')
  router.push({ name: 'settings' })
}

function remove() {
  if (!deleting.value) return
  settings.forgetUser(deleting.value.id)
  store.removeUser(deleting.value.id)
  deleting.value = null
}
const locale = computed({ get: () => settings.activeLocale, set: settings.setLocale })
</script>

<template>
  <div class="fixed inset-0 z-20 grid items-start bg-ink/60 p-4 pt-20" @click.self="emit('close')">
    <div role="dialog" aria-modal="true" aria-labelledby="user-dialog-title" class="mx-auto grid w-full max-w-md gap-3 rounded-2xl bg-white p-5 text-ink">
      <div class="flex items-center justify-between">
        <h2 id="user-dialog-title" class="text-2xl font-extrabold">{{ $i18n('user-dialog-title') }}</h2>
        <IconButton icon="close" label-key="user-dialog-close" tone="soft" @click="emit('close')" />
      </div>
      <ul class="grid gap-2">
        <UserRow
          v-for="user in users"
          :key="user.id"
          :user="user"
          :current="user.id === currentId"
          @select="select"
          @settings="openSettings"
          @delete="deleting = user"
        />
      </ul>
      <NameForm ref="addForm" data-test="add-user" submit-key="user-dialog-add" clear-on-submit @submit="add" />
      <LocaleToggle v-model="locale" :locales="LOCALES" />
      <p class="text-sm text-muted">{{ $i18n('user-dialog-hint') }}</p>
    </div>
    <DeleteUserDialog v-if="deleting" :name="deleting.name" @confirm="remove" @cancel="deleting = null" />
  </div>
</template>
