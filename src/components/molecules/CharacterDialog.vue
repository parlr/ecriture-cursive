<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import IconButton from '@/components/atoms/IconButton.vue'
import { pageCount, pageItems, pageOf } from '@/domain/pagination.js'

const props = defineProps({
  characters: { type: Array, required: true },
  currentIndex: { type: Number, required: true },
  pageSize: { type: Number, default: 26 },
})
const emit = defineEmits(['pick', 'close'])

const page = ref(pageOf(props.currentIndex, props.pageSize))
const pages = computed(() => pageCount(props.characters.length, props.pageSize))
const shown = computed(() => pageItems(props.characters, page.value, props.pageSize))

const closeOnEscape = (event) => event.key === 'Escape' && emit('close')
onMounted(() => window.addEventListener('keydown', closeOnEscape))
onBeforeUnmount(() => window.removeEventListener('keydown', closeOnEscape))
</script>

<template>
  <div data-test="backdrop" class="fixed inset-0 z-20 grid items-start bg-ink/60 p-4 pt-20" @click.self="emit('close')">
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="character-dialog-title"
      class="mx-auto grid w-full max-w-md gap-3 rounded-2xl bg-white p-5 text-ink"
    >
      <div class="flex items-center justify-between">
        <h2 id="character-dialog-title" class="text-2xl font-extrabold">{{ $i18n('character-dialog-title') }}</h2>
        <IconButton data-test="close" icon="close" label-key="character-dialog-close" class="bg-soft text-primary" @click="emit('close')" />
      </div>
      <ul class="grid grid-cols-6 gap-1.5">
        <li v-for="{ item, index } in shown" :key="index">
          <button
            type="button"
            data-test="character"
            :aria-current="String(index === currentIndex)"
            class="grid aspect-square min-h-11 w-full cursor-pointer place-items-center rounded-xl border-2 text-xl font-extrabold focus-visible:outline-3 focus-visible:outline-accent"
            :class="index === currentIndex ? 'border-primary bg-primary text-white' : 'border-line bg-soft text-ink'"
            @click="emit('pick', index)"
          >
            {{ item }}
          </button>
        </li>
      </ul>
      <nav class="flex items-center justify-between gap-2" :aria-label="$i18n('character-dialog-pages')">
        <IconButton
          data-test="previous"
          icon="previous"
          label-key="character-dialog-previous"
          class="bg-soft text-primary disabled:cursor-not-allowed disabled:opacity-40"
          :disabled="page === 0"
          @click="page--"
        />
        <span class="text-sm text-muted">{{ $i18n('character-dialog-page', page + 1, pages) }}</span>
        <IconButton
          data-test="next"
          icon="next"
          label-key="character-dialog-next"
          class="bg-soft text-primary disabled:cursor-not-allowed disabled:opacity-40"
          :disabled="page === pages - 1"
          @click="page++"
        />
      </nav>
    </div>
  </div>
</template>
