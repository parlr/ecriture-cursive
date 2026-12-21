<script setup>
import { ref } from 'vue'
import BaseButton from '@/components/atoms/BaseButton.vue'
import BaseInput from '@/components/atoms/BaseInput.vue'
import BaseRange from '@/components/atoms/BaseRange.vue'
import CelebrationBurst from '@/components/atoms/CelebrationBurst.vue'
import IconButton from '@/components/atoms/IconButton.vue'
import LocaleSelect from '@/components/atoms/LocaleSelect.vue'
import PracticePrompt from '@/components/atoms/PracticePrompt.vue'
import ProgressBar from '@/components/atoms/ProgressBar.vue'
import ResultBadge from '@/components/atoms/ResultBadge.vue'
import ScorePill from '@/components/atoms/ScorePill.vue'
import SegmentedControl from '@/components/atoms/SegmentedControl.vue'
import ToggleChip from '@/components/atoms/ToggleChip.vue'
import UserAvatar from '@/components/atoms/UserAvatar.vue'
import CharacterDialog from '@/components/molecules/CharacterDialog.vue'
import CharacterPicker from '@/components/molecules/CharacterPicker.vue'
import FontPicker from '@/components/molecules/FontPicker.vue'
import LeaderboardRow from '@/components/molecules/LeaderboardRow.vue'
import NameForm from '@/components/molecules/NameForm.vue'
import UserRow from '@/components/molecules/UserRow.vue'
import TracingBoard from '@/components/organisms/TracingBoard.vue'
import { modelFontUrls } from '@/domain/fonts.js'
import { LOCALES } from '@/domain/locales.js'

// Demo data only: organisms that read stores are shown on their own pages.
const demoUser = { id: 'demo', name: 'Ulysse', firstTry: 12, total: 15 }
const longUser = { id: 'long', name: 'Maximilien-Alexandre', firstTry: 3, total: 9 }
const text = ref('Ulysse')
const order = ref('alphabetical')
const orders = [
  { value: 'alphabetical', labelKey: 'settings-panel-alphabetical' },
  { value: 'random', labelKey: 'settings-panel-random' },
]
const fonts = modelFontUrls({ source: 'default' }, import.meta.env.BASE_URL)
const lastScore = ref(null)
const threshold = ref(95)
const locale = ref('fr')
const celebration = ref(0)
const demoCharacters = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789']
const pickedIndex = ref(4)
const dialogOpen = ref(false)
</script>

<template>
  <div class="mx-auto grid w-full max-w-3xl gap-10 overflow-y-auto p-4">
    <h1 class="text-3xl font-extrabold">Styleguide</h1>

    <section class="grid gap-6">
      <h2 class="text-2xl font-bold">Atoms</h2>
      <article class="grid gap-2">
        <h3 class="font-semibold">BaseButton</h3>
        <p class="text-sm text-muted">Main and secondary actions.</p>
        <div class="flex flex-wrap gap-2">
          <BaseButton label-key="practice-session-next" />
          <BaseButton variant="secondary" label-key="practice-session-clear" />
          <BaseButton label-key="welcome-dialog-start" disabled />
        </div>
      </article>
      <article class="grid gap-2">
        <h3 class="font-semibold">BaseInput</h3>
        <p class="text-sm text-muted">Text field labelled by its placeholder.</p>
        <BaseInput v-model="text" label-key="name-form-label" />
      </article>
      <article class="grid gap-2">
        <h3 class="font-semibold">BaseRange</h3>
        <p class="text-sm text-muted">Slider with its value in percent, such as the success threshold.</p>
        <div class="rounded-xl bg-soft p-2"><BaseRange v-model="threshold" label-key="settings-panel-threshold" :min="80" :max="99" /></div>
      </article>
      <article class="grid gap-2">
        <h3 class="font-semibold">CelebrationBurst</h3>
        <p class="text-sm text-muted">Confetti and a hopping star on success. Hidden when the device asks for reduced motion.</p>
        <div class="relative h-56 overflow-hidden rounded-xl bg-soft">
          <CelebrationBurst :key="celebration" />
          <BaseButton label-key="practice-session-next" class="absolute top-2 left-2" @click="celebration++" />
        </div>
      </article>
      <article class="grid gap-2">
        <h3 class="font-semibold">IconButton</h3>
        <p class="text-sm text-muted">Square button with an icon and an accessible label.</p>
        <div class="flex gap-2 rounded-xl bg-primary p-2 text-white">
          <IconButton icon="back" label-key="top-bar-practice" />
          <IconButton icon="trophy" label-key="top-bar-leaderboard" />
          <IconButton icon="gear" label-key="top-bar-settings" />
          <IconButton icon="pencil" label-key="user-row-rename" />
        </div>
      </article>
      <article class="grid gap-2">
        <h3 class="font-semibold">LocaleSelect</h3>
        <p class="text-sm text-muted">Language picker with flags, in the welcome and user dialogs.</p>
        <div><LocaleSelect v-model="locale" :locales="LOCALES" /></div>
      </article>
      <article class="grid gap-2">
        <h3 class="font-semibold">PracticePrompt</h3>
        <p class="text-sm text-muted">Instruction above the model. The letter is a button that opens the character list.</p>
        <PracticePrompt :letter="demoCharacters[pickedIndex].toLocaleUpperCase('fr')" @pick="dialogOpen = true" />
      </article>
      <article class="grid gap-2">
        <h3 class="font-semibold">ProgressBar</h3>
        <p class="text-sm text-muted">Share of a series or a success rate.</p>
        <ProgressBar :value="0" label-key="practice-session-progress" />
        <ProgressBar :value="0.4" label-key="practice-session-progress" />
        <ProgressBar :value="1" label-key="practice-session-progress" />
      </article>
      <article class="grid gap-2">
        <h3 class="font-semibold">ResultBadge</h3>
        <p class="text-sm text-muted">Ring with the tracing score, on the success banner.</p>
        <div class="flex gap-3 rounded-xl bg-ok p-3 text-white">
          <ResultBadge :score="0.8" />
          <ResultBadge :score="0.96" />
          <ResultBadge :score="1" />
        </div>
      </article>
      <article class="grid gap-2">
        <h3 class="font-semibold">ScorePill</h3>
        <p class="text-sm text-muted">First-try successes over total.</p>
        <div class="flex gap-2 rounded-xl bg-primary p-2">
          <ScorePill :first-try="0" :total="0" />
          <ScorePill :first-try="12" :total="15" />
          <ScorePill :first-try="1234" :total="1500" />
        </div>
      </article>
      <article class="grid gap-2">
        <h3 class="font-semibold">SegmentedControl</h3>
        <p class="text-sm text-muted">Choice between a few options.</p>
        <div class="rounded-xl bg-soft p-2"><SegmentedControl v-model="order" :options="orders" /></div>
      </article>
      <article class="grid gap-2">
        <h3 class="font-semibold">ToggleChip</h3>
        <p class="text-sm text-muted">On or off option.</p>
        <div class="flex gap-2">
          <ToggleChip label-key="character-picker-uppercase" :pressed="true" />
          <ToggleChip label-key="character-picker-digits" :pressed="false" />
        </div>
      </article>
      <article class="grid gap-2">
        <h3 class="font-semibold">UserAvatar</h3>
        <p class="text-sm text-muted">Initial of a first name, in four tones.</p>
        <div class="flex gap-2 rounded-xl bg-primary p-2">
          <UserAvatar name="Ulysse" /><UserAvatar name="élise" tone="light" /><UserAvatar name="Noé" tone="glass" /><UserAvatar name="" tone="accent" />
        </div>
      </article>
    </section>

    <section class="grid gap-6">
      <h2 class="text-2xl font-bold">Molecules</h2>
      <article class="grid gap-2">
        <h3 class="font-semibold">CharacterDialog</h3>
        <p class="text-sm text-muted">Paginated list of the characters to practise. Picked: {{ demoCharacters[pickedIndex] }}</p>
        <div><BaseButton label-key="character-dialog-title" @click="dialogOpen = true" /></div>
        <CharacterDialog
          v-if="dialogOpen"
          :characters="demoCharacters"
          :current-index="pickedIndex"
          @pick="(i) => ((pickedIndex = i), (dialogOpen = false))"
          @close="dialogOpen = false"
        />
      </article>
      <article class="grid gap-2">
        <h3 class="font-semibold">CharacterPicker</h3>
        <p class="text-sm text-muted">Character groups and the editable list.</p>
        <CharacterPicker characters="abcdefghijklmnopqrstuvwxyz" :groups="{ uppercase: false, lowercase: true, digits: false }" />
      </article>
      <article class="grid gap-2">
        <h3 class="font-semibold">FontPicker</h3>
        <p class="text-sm text-muted">Default font, a file or a web address.</p>
        <FontPicker :font="{ source: 'default' }" />
        <FontPicker :font="{ source: 'url', url: 'https://example.org/font.woff2' }" />
      </article>
      <article class="grid gap-2">
        <h3 class="font-semibold">LeaderboardRow</h3>
        <p class="text-sm text-muted">One ranked user; the current one is outlined.</p>
        <ol class="grid gap-2">
          <LeaderboardRow :rank="1" :user="demoUser" highlighted />
          <LeaderboardRow :rank="2" :user="longUser" />
        </ol>
      </article>
      <article class="grid gap-2">
        <h3 class="font-semibold">NameForm</h3>
        <p class="text-sm text-muted">First-name field with a submit button.</p>
        <NameForm submit-key="welcome-dialog-start" />
      </article>
      <article class="grid gap-2">
        <h3 class="font-semibold">UserRow</h3>
        <p class="text-sm text-muted">A user to select; the current one can be renamed.</p>
        <ul class="grid gap-2">
          <UserRow :user="demoUser" :current="true" />
          <UserRow :user="longUser" :current="false" />
        </ul>
      </article>
    </section>

    <section class="grid gap-6">
      <h2 class="text-2xl font-bold">Organisms</h2>
      <article class="grid gap-2">
        <h3 class="font-semibold">TracingBoard</h3>
        <p class="text-sm text-muted">Model letter and drawing area. Last score: {{ lastScore === null ? '—' : Math.round(lastScore * 100) + ' %' }}</p>
        <div class="flex h-80 flex-col rounded-xl bg-soft p-2">
          <TracingBoard character="a" :fonts="fonts" @score="lastScore = $event" />
        </div>
      </article>
      <p class="text-sm text-muted">TopBar, UserDialog, WelcomeDialog, PracticeSession, SettingsPanel and LeaderboardBoard read the stores: see them in the app.</p>
    </section>

    <section class="grid gap-6">
      <h2 class="text-2xl font-bold">Views</h2>
      <ul class="list-disc pl-5">
        <li><RouterLink class="text-primary underline" :to="{ name: 'practice' }">PracticeView</RouterLink></li>
        <li><RouterLink class="text-primary underline" :to="{ name: 'settings' }">SettingsView</RouterLink></li>
        <li><RouterLink class="text-primary underline" :to="{ name: 'leaderboard' }">LeaderboardView</RouterLink></li>
      </ul>
    </section>
  </div>
</template>
