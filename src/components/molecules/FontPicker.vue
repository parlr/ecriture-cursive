<script setup>
import { ref, watch } from 'vue'
import BaseButton from '@/components/atoms/BaseButton.vue'
import BaseInput from '@/components/atoms/BaseInput.vue'

const props = defineProps({ font: { type: Object, required: true } })
const emit = defineEmits(['use-default', 'use-url', 'use-file'])

const source = ref(props.font.source)
const url = ref(props.font.source === 'url' ? props.font.url : '')
// The font changes from outside too, such as when another child is chosen.
watch(
  () => props.font,
  (font) => {
    source.value = font.source
    url.value = font.source === 'url' ? font.url : ''
  },
)

function changeSource() {
  if (source.value === 'default') emit('use-default')
}

function readFile(event) {
  const [file] = event.target.files
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => emit('use-file', file.name, reader.result)
  reader.readAsDataURL(file)
}
</script>

<template>
  <div class="grid gap-2">
    <select
      v-model="source"
      :aria-label="$i18n('font-picker-source')"
      class="min-h-11 w-full rounded-xl border-2 border-line bg-white px-3 text-base text-ink focus-visible:outline-3 focus-visible:outline-accent"
      @change="changeSource"
    >
      <option value="default">{{ $i18n('font-picker-default') }}</option>
      <option value="file">{{ $i18n('font-picker-file') }}</option>
      <option value="url">{{ $i18n('font-picker-url') }}</option>
    </select>
    <label v-if="source === 'file'" class="grid gap-1 text-sm text-muted">
      <span v-if="font.source === 'file'">{{ $i18n('font-picker-current-file', font.name) }}</span>
      <input
        type="file"
        accept=".woff2,.woff,.ttf,.otf,font/*"
        class="min-h-11 text-base text-ink file:mr-3 file:min-h-11 file:rounded-xl file:border-0 file:bg-primary file:px-4 file:font-bold file:text-white"
        @change="readFile"
      />
    </label>
    <form v-if="source === 'url'" class="flex gap-2" @submit.prevent="emit('use-url', url)">
      <BaseInput v-model="url" type="url" label-key="font-picker-url-placeholder" />
      <BaseButton type="submit" label-key="font-picker-apply" class="shrink-0" />
    </form>
  </div>
</template>
