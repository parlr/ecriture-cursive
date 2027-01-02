<script setup lang="ts">
import { ref } from 'vue'
import BaseButton from '@/components/atoms/BaseButton.vue'
import BaseInput from '@/components/atoms/BaseInput.vue'
import BaseRange from '@/components/atoms/BaseRange.vue'
import CelebrationBurst from '@/components/atoms/CelebrationBurst.vue'
import ColorSwatches from '@/components/atoms/ColorSwatches.vue'
import FontPreview from '@/components/atoms/FontPreview.vue'
import FullscreenButton from '@/components/atoms/FullscreenButton.vue'
import HoldButton from '@/components/atoms/HoldButton.vue'
import IconButton from '@/components/atoms/IconButton.vue'
import LinkButton from '@/components/atoms/LinkButton.vue'
import LoadingSpinner from '@/components/atoms/LoadingSpinner.vue'
import LocaleToggle from '@/components/atoms/LocaleToggle.vue'
import PracticePrompt from '@/components/atoms/PracticePrompt.vue'
import ProgressBar from '@/components/atoms/ProgressBar.vue'
import ResultBadge from '@/components/atoms/ResultBadge.vue'
import ScorePill from '@/components/atoms/ScorePill.vue'
import SparkleBurst from '@/components/atoms/SparkleBurst.vue'
import ToggleGroup from '@/components/atoms/ToggleGroup.vue'
import UserAvatar from '@/components/atoms/UserAvatar.vue'
import AppFooter from '@/components/molecules/AppFooter.vue'
import CharacterDialog from '@/components/molecules/CharacterDialog.vue'
import CharacterPicker from '@/components/molecules/CharacterPicker.vue'
import DeleteUserDialog from '@/components/molecules/DeleteUserDialog.vue'
import FontPicker from '@/components/molecules/FontPicker.vue'
import LeaderboardRow from '@/components/molecules/LeaderboardRow.vue'
import NameForm from '@/components/molecules/NameForm.vue'
import PracticeActions from '@/components/molecules/PracticeActions.vue'
import ResultToast from '@/components/molecules/ResultToast.vue'
import UserRow from '@/components/molecules/UserRow.vue'
import LeaderboardBoard from '@/components/organisms/LeaderboardBoard.vue'
import PracticeSession from '@/components/organisms/PracticeSession.vue'
import SettingsPanel from '@/components/organisms/SettingsPanel.vue'
import TopBar from '@/components/organisms/TopBar.vue'
import TracingBoard from '@/components/organisms/TracingBoard.vue'
import UserDialog from '@/components/organisms/UserDialog.vue'
import WelcomeDialog from '@/components/organisms/WelcomeDialog.vue'
import { type CharacterGroup, type CharacterOrder, PRIMARY_GROUPS, SECONDARY_GROUPS } from '@/domain/characters.ts'
import { DEFAULT_COLOR, THEME_COLORS } from '@/domain/colors.ts'
import { modelFontUrls, previewFontUrls } from '@/domain/fonts.ts'
import { LOCALES, type LocaleCode } from '@/domain/locales.ts'
import { useSettingsStore } from '@/stores/settings.ts'
import App from '@/App.vue'
import DemoScreen from '@/styleguide/DemoScreen.vue'
import { FIRST_VISIT, WITH_USERS } from '@/styleguide/demoData.ts'

// Demo data only: organisms that read stores are shown on their own pages.
const demoGroups = {
  uppercase: false,
  lowercase: true,
  digits: false,
  chinese: false,
  hiragana: false,
  katakana: false,
  hangul: false,
}
const demoUser = { id: 'demo', name: 'Ulysse', firstTry: 12, total: 15 }
const longUser = { id: 'long', name: 'Maximilien-Alexandre', firstTry: 3, total: 9 }
const text = ref('Ulysse')
const order = ref<CharacterOrder>('alphabetical')
const orders: { value: CharacterOrder; labelKey: string }[] = [
  { value: 'alphabetical', labelKey: 'settings-panel-alphabetical' },
  { value: 'random', labelKey: 'settings-panel-random' },
]
const toOption = (group: CharacterGroup) => ({ value: group, labelKey: `character-picker-${group}` })
const letterSets = PRIMARY_GROUPS.map(toOption)
const scripts = SECONDARY_GROUPS.map(toOption)
const fonts = modelFontUrls({ source: 'default' })
const hanziFonts = modelFontUrls({ source: 'default' }, '愛')
const previewFonts = previewFontUrls({ source: 'default' })
const lastScore = ref<number | null>(null)
const threshold = ref(95)
const locale = ref<LocaleCode>('fr')
const color = ref(DEFAULT_COLOR)
const deleteOpen = ref(false)
const celebration = ref(0)
const sparkles = ref(0)
const demoSucceeded = ref(false)
const demoHolds = ref(0)
const demoCharacters = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789']
const pickedIndex = ref(4)
const dialogOpen = ref(false)
// Demos speak the language the styleguide reader chose in the app.
const demoLocale = useSettingsStore().activeLocale

const organisms = [
  { name: 'LeaderboardBoard', purpose: 'Podium and ranking of the children on this device.', component: LeaderboardBoard, seed: WITH_USERS },
  { name: 'PracticeSession', purpose: 'Prompt, model, tracing and success for one series.', component: PracticeSession, seed: WITH_USERS },
  { name: 'SettingsPanel', purpose: 'Order, threshold, characters, font and score.', component: SettingsPanel, seed: WITH_USERS },
  { name: 'TopBar', purpose: 'Current child, score and navigation.', component: TopBar, seed: WITH_USERS },
  { name: 'UserDialog', purpose: 'Choose, rename or add a child, and change the language.', component: UserDialog, seed: WITH_USERS },
  { name: 'WelcomeDialog', purpose: 'Asks the first name and the language on the first visit.', component: WelcomeDialog, seed: FIRST_VISIT },
]

const screens = [
  { name: 'First visit', purpose: 'No child yet: the app asks for a first name.', route: '/', seed: FIRST_VISIT },
  { name: 'PracticeView', purpose: 'Trace the character the prompt asks for.', route: '/', seed: WITH_USERS },
  { name: 'SettingsView', purpose: 'Settings for the whole device.', route: '/reglages', seed: WITH_USERS },
  { name: 'LeaderboardView', purpose: 'Ranking by first-try success rate.', route: '/classement', seed: WITH_USERS },
  { name: 'ChangelogView', purpose: 'What changed in each version.', route: '/nouveautes', seed: WITH_USERS },
  { name: 'SupportView', purpose: 'For adults: why and where to donate.', route: '/soutenir', seed: WITH_USERS },
]
</script>

<template>
  <div class="mx-auto grid w-full max-w-5xl gap-10 overflow-y-auto p-4">
    <h1 class="text-3xl font-extrabold">Styleguide</h1>

    <section class="grid gap-6">
      <h2 class="text-2xl font-bold">Atoms</h2>
      <article class="grid gap-2">
        <h3 class="font-semibold">BaseButton</h3>
        <p class="text-sm text-muted">Main and secondary actions.</p>
        <div class="flex flex-wrap gap-2">
          <BaseButton label-key="practice-session-next" />
          <BaseButton variant="secondary" label-key="practice-session-undo" />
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
        <h3 class="font-semibold">ColorSwatches</h3>
        <p class="text-sm text-muted">Accent colour picker. Every swatch keeps white text readable.</p>
        <ColorSwatches v-model="color" :colors="THEME_COLORS" />
      </article>
      <article class="grid gap-2">
        <h3 class="font-semibold">FontPreview</h3>
        <p class="text-sm text-muted">Editable text in the chosen font, to check the characters it supports. The button fills in the child's characters.</p>
        <FontPreview :fonts="previewFonts" characters="abcé水あㄱ" />
      </article>
      <article class="grid gap-2">
        <h3 class="font-semibold">FullscreenButton</h3>
        <p class="text-sm text-muted">Round button in the bottom-right corner of the tracing board: puts the whole app in full screen, and follows the real state. Hidden where the browser has no Fullscreen API, such as Safari on iPhone.</p>
        <div><FullscreenButton /></div>
      </article>
      <article class="grid gap-2">
        <h3 class="font-semibold">HoldButton</h3>
        <p class="text-sm text-muted">Round button that must be held for 400 ms: golden sparkles fly past the finger, then it acts. Released early, they stop. Clears the tracing board.</p>
        <div><HoldButton icon="broom" label-key="practice-session-clear-hold" @hold="demoHolds++" /> <span class="text-sm text-muted">{{ demoHolds }}</span></div>
      </article>
      <article class="grid gap-2">
        <h3 class="font-semibold">IconButton</h3>
        <p class="text-sm text-muted">Square button with an icon and an accessible label.</p>
        <div class="flex gap-2 rounded-xl bg-primary p-2 text-white">
          <IconButton icon="back" label-key="top-bar-practice" />
          <IconButton icon="trophy" label-key="top-bar-leaderboard" />
          <IconButton icon="gear" label-key="top-bar-settings" />
          <IconButton icon="trash" label-key="user-row-delete" />
        </div>
      </article>
      <article class="grid gap-2">
        <h3 class="font-semibold">LinkButton</h3>
        <p class="text-sm text-muted">Link that looks like a button, with an icon and an optional hint. A web address opens in a new tab.</p>
        <div class="grid gap-3 sm:grid-cols-2">
          <LinkButton to="https://ko-fi.com/edouard_lopez" icon="coffee" label-key="support-view-kofi" hint-key="support-view-kofi-hint" />
          <LinkButton :to="{ name: 'support' }" icon="heart" variant="secondary" label-key="support-view-title" />
        </div>
      </article>
      <article class="grid gap-2">
        <h3 class="font-semibold">LoadingSpinner</h3>
        <p class="text-sm text-muted">Shown in the font preview while a custom font loads.</p>
        <LoadingSpinner label-key="font-preview-loading" class="justify-self-start" />
      </article>
      <article class="grid gap-2">
        <h3 class="font-semibold">LocaleToggle</h3>
        <p class="text-sm text-muted">Language picker with flags, in the welcome and user dialogs.</p>
        <div><LocaleToggle v-model="locale" :locales="LOCALES" /></div>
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
        <p class="text-sm text-muted">Ring with the tracing score, on the success and try-again banners.</p>
        <div class="flex gap-3 rounded-xl bg-ok p-3 text-white">
          <ResultBadge :score="0.8" />
          <ResultBadge :score="0.96" />
          <ResultBadge :score="1" />
        </div>
        <div class="flex gap-3 rounded-xl bg-accent p-3 text-white">
          <ResultBadge :score="0.72" tone="retry" />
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
        <h3 class="font-semibold">SparkleBurst</h3>
        <p class="text-sm text-muted">Golden sparkles around a held button. Hidden when the device asks for reduced motion.</p>
        <div class="relative grid h-56 place-items-center rounded-xl bg-soft">
          <SparkleBurst :key="sparkles" />
          <IconButton icon="next" label-key="practice-session-next" class="absolute top-2 left-2" @click="sparkles++" />
        </div>
      </article>
      <article class="grid gap-2">
        <h3 class="font-semibold">ToggleGroup</h3>
        <p class="text-sm text-muted">Joined toggle buttons, for one choice or several. A button in use stays pushed in. The lighter secondary tone is for other scripts.</p>
        <div class="grid gap-3 rounded-xl bg-soft p-3">
          <ToggleGroup label-key="settings-panel-order" :options="orders" :pressed="[order]" @toggle="order = $event" />
          <ToggleGroup label-key="settings-panel-characters" :options="letterSets" :pressed="['uppercase', 'lowercase']" />
          <ToggleGroup label-key="character-picker-scripts" tone="secondary" :options="scripts" :pressed="['hiragana']" />
        </div>
      </article>
      <article class="grid gap-2">
        <h3 class="font-semibold">UserAvatar</h3>
        <p class="text-sm text-muted">Initial of a first name, in five tones and two sizes.</p>
        <div class="flex gap-2 rounded-xl bg-primary p-2">
          <UserAvatar name="Ulysse" /><UserAvatar name="élise" tone="light" /><UserAvatar name="Noé" tone="glass" /><UserAvatar name="" tone="accent" />
        </div>
        <div class="flex items-center gap-2 text-sm text-muted">
          <UserAvatar name="Ulysse" tone="muted" size="sm" /> Small and discreet, for hints.
        </div>
      </article>
    </section>

    <section class="grid gap-6">
      <h2 class="text-2xl font-bold">Molecules</h2>
      <article class="grid gap-2">
        <h3 class="font-semibold">AppFooter</h3>
        <p class="text-sm text-muted">Bottom of the settings, on one line: the app version, which opens the changelog, and the author, whose name opens the GitHub profile.</p>
        <AppFooter version="1.2.3" />
      </article>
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
        <CharacterPicker characters="abcdefghijklmnopqrstuvwxyz" :groups="demoGroups" />
      </article>
      <article class="grid gap-2">
        <h3 class="font-semibold">DeleteUserDialog</h3>
        <p class="text-sm text-muted">Confirms a deletion: Delete stays disabled until the exact name is typed.</p>
        <div><BaseButton label-key="user-row-delete" variant="danger" @click="deleteOpen = true" /></div>
        <DeleteUserDialog v-if="deleteOpen" name="Léa" @confirm="deleteOpen = false" @cancel="deleteOpen = false" />
      </article>
      <article class="grid gap-2">
        <h3 class="font-semibold">FontPicker</h3>
        <p class="text-sm text-muted">Default font or a web address. The last address stays saved.</p>
        <FontPicker source="default" />
        <FontPicker source="url" address="https://example.org/font.woff2" />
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
        <h3 class="font-semibold">PracticeActions</h3>
        <p class="text-sm text-muted">Undo and skip (24 % each) around the check button; undo is greyed out on a blank board. On success, next grows over both.</p>
        <div class="grid max-w-sm gap-2 rounded-xl bg-white">
          <PracticeActions :can-check="false" :can-undo="false" :succeeded="false" />
          <PracticeActions :can-check="true" :can-undo="true" :succeeded="false" />
          <PracticeActions :can-check="true" :can-undo="true" :succeeded="demoSucceeded" @next="demoSucceeded = false" @check="demoSucceeded = true" />
        </div>
      </article>
      <article class="grid gap-2">
        <h3 class="font-semibold">ResultToast</h3>
        <p class="text-sm text-muted">Result message over the bottom of the board, with the score. Tap it to close it.</p>
        <div class="grid max-w-sm gap-2">
          <ResultToast message-key="practice-session-success-first-try" :score="0.97" />
          <ResultToast message-key="practice-session-try-again" :score="0.62" tone="retry" />
        </div>
      </article>
      <article class="grid gap-2">
        <h3 class="font-semibold">UserRow</h3>
        <p class="text-sm text-muted">A user to select. The gear opens their settings; swipe left to reveal the trash.</p>
        <ul class="grid gap-2">
          <UserRow :user="demoUser" :current="true" />
          <UserRow :user="longUser" :current="false" />
        </ul>
      </article>
    </section>

    <section class="grid gap-6">
      <h2 class="text-2xl font-bold">Organisms</h2>
      <p class="text-sm text-muted">Each organism below runs in its own demo app, with sample children kept in memory: the device's real data stays untouched.</p>
      <div class="grid gap-8 sm:grid-cols-2">
        <article v-for="demo in organisms" :key="demo.name" class="grid content-start gap-2">
          <h3 class="font-semibold">{{ demo.name }}</h3>
          <p class="text-sm text-muted">{{ demo.purpose }}</p>
          <DemoScreen :component="demo.component" :seed="demo.seed" :locale="demoLocale" />
        </article>
        <article class="grid content-start gap-2">
          <h3 class="font-semibold">TracingBoard</h3>
          <p class="text-sm text-muted">Model letter and drawing area. Last score: {{ lastScore === null ? '—' : Math.round(lastScore * 100) + ' %' }}</p>
          <div class="flex h-80 flex-col rounded-xl bg-soft p-2">
            <TracingBoard character="a" :fonts="fonts" @score="lastScore = $event" />
          </div>
        </article>
        <article class="grid content-start gap-2">
          <h3 class="font-semibold">TracingBoard, square script</h3>
          <p class="text-sm text-muted">A Chinese, Japanese or Korean character in Noto Serif, on its 田 practice grid.</p>
          <div class="flex h-80 flex-col rounded-xl bg-soft p-2">
            <TracingBoard character="愛" :fonts="hanziFonts" @score="lastScore = $event" />
          </div>
        </article>
      </div>
    </section>

    <section class="grid gap-6">
      <h2 class="text-2xl font-bold">Views</h2>
      <p class="text-sm text-muted">Whole screens, as a child sees them on a phone. Draw on the practice screen to see the success state.</p>
      <div class="grid gap-8 sm:grid-cols-2">
        <article v-for="screen in screens" :key="screen.name" class="grid content-start gap-2">
          <h3 class="font-semibold">{{ screen.name }}</h3>
          <p class="text-sm text-muted">{{ screen.purpose }}</p>
          <DemoScreen :component="App" :seed="screen.seed" :route="screen.route" :locale="demoLocale" />
        </article>
      </div>
    </section>
  </div>
</template>
