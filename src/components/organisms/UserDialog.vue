<script setup>
import { storeToRefs } from 'pinia'
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import LocaleSelect from '@/components/atoms/LocaleSelect.vue'
import IconButton from '@/components/atoms/IconButton.vue'
import DeleteUserDialog from '@/components/molecules/DeleteUserDialog.vue'
import NameForm from '@/components/molecules/NameForm.vue'
import UserRow from '@/components/molecules/UserRow.vue'
import { LOCALES } from '@/domain/locales.js'
import { useSettingsStore } from '@/stores/settings.js'
import { useUsersStore } from '@/stores/users.js'

const props = defineProps({
  // Opened from the "+" button: the new name field gets the focus.
  adding: { type: Boolean, default: false },
})
const emit = defineEmits(['close'])
const store = useUsersStore()
const { users, currentId } = storeToRefs(store)
const settings = useSettingsStore()
const router = useRouter()
const addForm = ref(null)
const deleting = ref(null)

const closeOnEscape = (event) => {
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

function select(id) {
  store.select(id)
  emit('close')
}

function add(name) {
  store.addUser(name)
  emit('close')
}

function openSettings(id) {
  store.select(id)
  emit('close')
  router.push({ name: 'settings' })
}

function remove() {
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
        <IconButton icon="close" label-key="user-dialog-close" class="bg-soft text-primary" @click="emit('close')" />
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
      <div class="flex items-center gap-2">
        <span class="flex-1 text-sm text-muted">{{ $i18n('locale-select-label') }}</span>
        <LocaleSelect v-model="locale" :locales="LOCALES" />
      </div>
      <p class="text-sm text-muted">{{ $i18n('user-dialog-hint') }}</p>
    </div>
    <DeleteUserDialog v-if="deleting" :name="deleting.name" @confirm="remove" @cancel="deleting = null" />
  </div>
</template>
