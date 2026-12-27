<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import CelebrationBurst from '@/components/atoms/CelebrationBurst.vue'
import FullscreenButton from '@/components/atoms/FullscreenButton.vue'
import PracticePrompt from '@/components/atoms/PracticePrompt.vue'
import ProgressBar from '@/components/atoms/ProgressBar.vue'
import HoldButton from '@/components/atoms/HoldButton.vue'
import CharacterDialog from '@/components/molecules/CharacterDialog.vue'
import PracticeActions from '@/components/molecules/PracticeActions.vue'
import ResultToast from '@/components/molecules/ResultToast.vue'
import { orderCharacters, promptLetter } from '@/domain/characters.ts'
import { modelFontUrls } from '@/domain/fonts.ts'
import {
  addStroke,
  createPractice,
  currentCharacter,
  jumpTo,
  nextCharacter,
  type Practice,
  retry,
  skip as skipCharacter,
  submitScore,
  undoStroke,
} from '@/domain/practice.ts'
import { toRatio } from '@/domain/threshold.ts'
import { useSettingsStore } from '@/stores/settings.ts'
import { useUsersStore } from '@/stores/users.ts'
import TracingBoard from './TracingBoard.vue'

const settings = useSettingsStore()
const users = useUsersStore()

const newPractice = () => createPractice(orderCharacters(settings.characterList, settings.order))
const practice = ref(newPractice())
const turn = ref(0)
const board = ref<InstanceType<typeof TracingBoard> | null>(null)
const picking = ref(false)
// Strokes on the board, so undo and check know when it is blank.
const strokes = ref(0)
const hasInk = computed(() => strokes.value > 0)

const character = computed(() => currentCharacter(practice.value))
const fonts = computed(() => modelFontUrls(settings.font, character.value))
const succeeded = computed(() => practice.value.status === 'success')
const firstTrySuccess = computed(() => succeeded.value && practice.value.attempt === 1)
const failed = computed(() => practice.value.status === 'failed')
const canCheck = computed(() => hasInk.value && practice.value.status === 'tracing')
const canUndo = computed(() => hasInk.value && !succeeded.value)

// The success message, and its star, step aside after a while or when touched; "next" stays.
const TOAST_MS = 4000
const toastVisible = ref(false)
let toastTimer: ReturnType<typeof setTimeout> | undefined
function hideToast() {
  clearTimeout(toastTimer)
  toastVisible.value = false
}
watch(succeeded, (now) => {
  hideToast()
  if (!now) return
  toastVisible.value = true
  toastTimer = setTimeout(hideToast, TOAST_MS)
})
onBeforeUnmount(() => clearTimeout(toastTimer))

// The retry message stays until touched, or until the next stroke or undo lifts the failure.
const retryVisible = ref(false)
watch(failed, (now) => (retryVisible.value = now))

// A new character starts on a blank board.
watch(turn, () => (strokes.value = 0))

watch(
  () => [settings.characters, settings.order],
  () => {
    practice.value = newPractice()
    turn.value++
  },
)

function moveOn(next: Practice) {
  const lapDone = next.index === 0 && settings.order === 'random'
  practice.value = lapDone ? newPractice() : next
  turn.value++
}

function onScore(score: number) {
  const { practice: updated, result } = submitScore(practice.value, score, toRatio(settings.threshold))
  practice.value = updated
  if (result) users.recordResult(result)
}

function onStroke() {
  strokes.value++
  practice.value = addStroke(practice.value)
}

function onUndone(left: number) {
  strokes.value = left
  practice.value = undoStroke(practice.value, left > 0)
}

function onCleared() {
  strokes.value = 0
  practice.value = retry(practice.value)
}
const next = () => moveOn(nextCharacter(practice.value))

function pick(index: number) {
  practice.value = jumpTo(practice.value, index)
  turn.value++
  picking.value = false
}

function skip() {
  const { practice: updated, result } = skipCharacter(practice.value)
  if (result) users.recordResult(result)
  moveOn(updated)
}
</script>

<template>
  <section v-if="!character" class="grid flex-1 place-items-center p-6 text-center text-muted">
    {{ $i18n('practice-session-empty') }}
  </section>
  <section v-else class="flex min-h-0 flex-1 flex-col">
    <ProgressBar
      :value="(practice.index + 1) / practice.queue.length"
      label-key="practice-session-progress"
    />
    <PracticePrompt :letter="promptLetter(character)" @pick="picking = true" />
    <CharacterDialog
      v-if="picking"
      :characters="practice.queue"
      :current-index="practice.index"
      @pick="pick"
      @close="picking = false"
    />
    <div class="relative flex min-h-0 flex-1 flex-col px-3">
      <TracingBoard
        :key="turn"
        ref="board"
        :character="character"
        :fonts="fonts"
        :ink="settings.color"
        @score="onScore"
        @stroke="onStroke"
        @cleared="onCleared"
        @undone="onUndone"
      />
      <!-- A long press clears everything, so a palm cannot wipe the board by accident. -->
      <HoldButton
        v-if="!succeeded"
        data-test="clear"
        icon="broom"
        label-key="practice-session-clear-hold"
        class="absolute bottom-3 left-6 z-10"
        @hold="board?.clear()"
      />
      <!-- Above skip, and still there after a success, when next takes the whole row. -->
      <div data-test="fullscreen" class="absolute right-6 bottom-3 z-10">
        <FullscreenButton />
      </div>
      <CelebrationBurst v-if="succeeded" :star="toastVisible" />
      <ResultToast
        v-if="succeeded && toastVisible"
        data-test="success-toast"
        :message-key="firstTrySuccess ? 'practice-session-success-first-try' : 'practice-session-success'"
        :score="practice.score ?? 0"
        class="absolute inset-x-6 bottom-3 z-20"
        @dismiss="hideToast"
      />
      <ResultToast
        v-if="failed && retryVisible"
        data-test="retry-toast"
        message-key="practice-session-try-again"
        :score="practice.score ?? 0"
        tone="retry"
        class="absolute inset-x-6 bottom-3 z-20"
        @dismiss="retryVisible = false"
      />
    </div>
    <PracticeActions
      :can-check="canCheck"
      :can-undo="canUndo"
      :succeeded="succeeded"
      @undo="board?.undo()"
      @check="board?.check()"
      @skip="skip"
      @next="next"
    />
  </section>
</template>
