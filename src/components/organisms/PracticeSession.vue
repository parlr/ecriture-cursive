<script setup>
import { computed, ref, watch } from 'vue'
import BaseButton from '@/components/atoms/BaseButton.vue'
import CelebrationBurst from '@/components/atoms/CelebrationBurst.vue'
import PracticePrompt from '@/components/atoms/PracticePrompt.vue'
import ProgressBar from '@/components/atoms/ProgressBar.vue'
import ResultBadge from '@/components/atoms/ResultBadge.vue'
import CharacterDialog from '@/components/molecules/CharacterDialog.vue'
import { orderCharacters, promptLetter } from '@/domain/characters.js'
import { modelFontUrls } from '@/domain/fonts.js'
import {
  createPractice,
  currentCharacter,
  jumpTo,
  nextCharacter,
  retry,
  skip as skipCharacter,
  submitScore,
} from '@/domain/practice.js'
import { toRatio } from '@/domain/threshold.js'
import { useSettingsStore } from '@/stores/settings.js'
import { useUsersStore } from '@/stores/users.js'
import TracingBoard from './TracingBoard.vue'

const settings = useSettingsStore()
const users = useUsersStore()

const newPractice = () => createPractice(orderCharacters(settings.characterList, settings.order))
const practice = ref(newPractice())
const turn = ref(0)
const board = ref(null)
const picking = ref(false)

const character = computed(() => currentCharacter(practice.value))
const fonts = computed(() => modelFontUrls(settings.font, import.meta.env.BASE_URL))
const succeeded = computed(() => practice.value.status === 'success')
const firstTrySuccess = computed(() => succeeded.value && practice.value.attempt === 1)

watch(
  () => [settings.characters, settings.order],
  () => {
    practice.value = newPractice()
    turn.value++
  },
)

function moveOn(next) {
  const lapDone = next.index === 0 && settings.order === 'random'
  practice.value = lapDone ? newPractice() : next
  turn.value++
}

function onScore(score) {
  const { practice: updated, result } = submitScore(practice.value, score, toRatio(settings.threshold))
  practice.value = updated
  if (result) users.recordResult(result)
}

const onCleared = () => (practice.value = retry(practice.value))
const next = () => moveOn(nextCharacter(practice.value))

function pick(index) {
  practice.value = jumpTo(practice.value, index)
  turn.value++
  picking.value = false
}

function skip() {
  const { practice: updated, result } = skipCharacter(practice.value)
  users.recordResult(result)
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
        @score="onScore"
        @cleared="onCleared"
      />
      <CelebrationBurst v-if="succeeded" />
      <div
        v-if="succeeded"
        role="status"
        class="absolute inset-x-6 bottom-3 flex animate-wobble items-center justify-between gap-3 rounded-2xl bg-ok px-4 py-3 font-extrabold text-white motion-reduce:animate-none"
      >
        <span>{{ $i18n(firstTrySuccess ? 'practice-session-success-first-try' : 'practice-session-success') }}</span>
        <ResultBadge :score="practice.score" />
      </div>
    </div>
    <div class="flex gap-2 p-3">
      <BaseButton variant="secondary" label-key="practice-session-clear" class="flex-1" @click="board?.clear()" />
      <BaseButton v-if="succeeded" data-test="next" label-key="practice-session-next" class="flex-1" @click="next" />
      <BaseButton v-else data-test="skip" variant="secondary" label-key="practice-session-skip" class="flex-1" @click="skip" />
    </div>
  </section>
</template>
