<script setup lang="ts">
import { ref } from 'vue'
import { useModelFonts } from '@/composables/useModelFonts.ts'
import type { FontUrls } from '@/domain/fonts.ts'
import BaseButton from './BaseButton.vue'
import LoadingSpinner from './LoadingSpinner.vue'

const props = defineProps<{
  fonts: FontUrls
  /** What the child writes, to try in one tap. */
  characters: string
  isLoading?: boolean
  hasFailed?: boolean
}>()
const loadedFonts = useModelFonts(() => props.fonts)
// Null until edited, so the sample follows the language. Never saved.
const text = ref<string | null>(null)
</script>

<template>
  <!-- The tallest preview ends in the middle of a line, to show that it scrolls. -->
  <div class="grid gap-2">
    <div class="grid min-h-32 rounded-xl border-2 border-line bg-white text-ink">
      <LoadingSpinner v-if="isLoading" label-key="font-preview-loading" />
      <template v-else-if="loadedFonts">
        <p v-if="hasFailed" role="alert" class="rounded-t-lg bg-accent p-2 text-sm text-white">
          {{ $i18n('font-preview-error') }}
        </p>
        <textarea
          :value="text ?? $i18n('font-preview-sample')"
          rows="1"
          autocapitalize="off"
          autocomplete="off"
          spellcheck="false"
          :aria-label="$i18n('font-preview-label')"
          class="field-sizing-content max-h-104 w-full resize-none rounded-lg px-3 text-3xl leading-[3.2] break-words focus-visible:outline-3 focus-visible:outline-accent"
          :style="{ fontFamily: loadedFonts.display }"
          @input="text = ($event.target as HTMLTextAreaElement).value"
        />
      </template>
    </div>
    <p class="text-sm text-muted">{{ $i18n('font-preview-hint') }}</p>
    <BaseButton
      variant="secondary"
      label-key="font-preview-characters"
      class="justify-self-start text-sm"
      @click="text = characters"
    />
  </div>
</template>
