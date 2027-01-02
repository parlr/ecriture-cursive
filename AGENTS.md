# AGENTS.md

Cursive handwriting practice app for children aged 5 to 8. Vue 3, TypeScript, Pinia, Tailwind 4, vue-banana-i18n, Vitest. See `README.md` for the architecture.

## Working rules

- Test first (TDD: red, green, refactor), then clean code. `npm run typecheck`, `npm test` and `npm run build` must pass.
- Tests use Vue Testing Library: find elements by role, accessible name or text, act with `user-event`.
- Atomic design: `atoms/`, `molecules/`, `organisms/`, `views/`. Atoms and molecules never import a store. Each component has its `*.spec.ts` next to it.
- Every visible text goes through i18n, in `i18n/fr.json`, `en.json` and `qqq.json`.
- The styleguide (`#/styleguide`) is the living mockup. Add new components and screens to it. There are no HTML mockups.
- One topic per PR. Base every PR on `main`, never on another PR. Rebase on `main` before merging, and merge with "rebase and merge".
- For a GitHub issue: ask questions first, update the issue description, and write code only after the owner says go.
- Conventional Commits. A feature or fix bumps `package.json` and adds an entry in `ChangelogView.vue`.
- Work in a git worktree, and detach its HEAD once the commits are pushed, so the branch can be checked out in the main folder.
- Never link to private conversations in commits, PRs or files.

## UI for children aged 5 to 8

- Short, simple words. Name each action with one word, the same everywhere, and write it next to its icon: "Clear", "Skip", "Undo".
- Lucide icons only (`@lucide/vue`).
- Joyful, bright colours. Text stays readable on each colour.
- Raised style for every button, sinking when pressed (`IconButton` `tone`).
- Toggle buttons instead of dropdowns, for example the language flags.
- Targets: iPad, Android tablets and phones. Mobile first.
- Zoom and other accidental gestures (pull to refresh, text selection, long-press menu) are blocked on every screen. Swipe to delete a user keeps working.

## Decisions

Newest first. A new decision replaces any older one it contradicts.

- 2027-01-02: Donations go to Édouard Lopez, through Ko-fi first (card or PayPal, no GitHub account) and GitHub Sponsors. They have their own page, for adults, opened by a button at the bottom of the settings. Practice never asks for money. Nothing blocks a child: the platforms ask for the payment details. Check the app stores' rules before a native app.
- 2026-12-27: A letter skipped without drawing on it does not count in the score. Once the child has drawn on it, skipping counts it as missed, even if the drawing was undone or cleared.
- 2026-12-27: A PR preview is served in `/preview/<number>-<branch>/`, such as `/preview/39-feat-joined-toggle-buttons/` (was `/pr-<number>/`). `scripts/preview-name.sh` is the only place that builds this name. The number keeps two branches with alike names apart; the `preview` folder keeps previews away from the app's own files. Old addresses are not redirected.
- 2026-12-27: Toggle buttons of one setting are joined, with no gap (`ToggleGroup`): order, characters, font and language. All are raised, and the ones in use stay pushed in, so position and colour both show the choice. The four scripts take two rows on a phone and one on a tablet. They keep a lighter colour, with dark text to stay readable.
- 2026-12-27: The font is chosen with two pills, with an icon and a short label: Marelle and Web. There is no font file upload any more: a file would take too much storage, so every custom font needs a web address. The font in use changes only once the new one works. The last address is saved for each child, so a tap on Marelle loses nothing. The font preview is an editable text, not saved, to check the characters a font supports; the app does not list the missing ones. A button fills in the child's characters. Noto Serif completes the preview, as in practice.
- 2026-12-27: No letter is drawn before its font is ready, and practice has no loading state. Our five fonts are embedded in the app's code (they were separate files, and Noto loaded only when traced). A custom font from a web address is a remote resource: the device keeps its address, never the font. The settings try it first; one that does not work gives a warning there, and the font in use stays. If it does not answer within 5 s in practice, Marelle replaces it, or Noto Serif for Chinese, Japanese and Korean, with no message. A custom font that lacks a Latin letter gets the browser's: checking it is up to the user.
- 2026-12-25: Each open PR gets a preview on GitHub Pages, in `/pr-<number>/`, linked from its "Preview" check. Pages holds one site, so every deploy publishes `main` and all previews together. `deploy.yml` only copies files that CI built: it never runs PR code, because its token can publish. Forks get no preview. A preview saves its data under its own `localStorage` keys.
- 2026-12-25: Chinese, Japanese and Korean characters get a narrower pen (0.045 em, was 0.07) and a stricter score (offset tolerance 0.035 em, was 0.06): almost every drawing scored 100 %. Latin letters keep 0.07 and 0.06.
- 2026-12-25: The practice screen keeps its character, ink, attempt and result while the child visits another screen. Changing the characters or their order starts over, and so does switching to another child. Nothing is kept after closing or reloading the app.
- 2026-12-24: Chinese, Japanese and Korean sets (issue 14), as lighter secondary chips under the Latin ones: Chinese (the 300 traditional characters of the HSK 3.0 handwriting list, elementary stage, first traditional form), Hiragana and Katakana (46 basic kana each, gojūon order), Korean (24 basic jamo). Noto Serif TC, JP and KR, self-hosted subsets, loaded only when one of their characters is traced; a custom font still comes first. The same Noto glyph is model and mask, the mask thickened by 0.02 em (not Noto Sans: it shares only 55 % of the ink). Square glyphs are sized on their em square and drawn in a 田 grid. No stroke order, no pinyin or romaji.
- 2026-12-24: Hold the broom 400 ms to clear (was 1 s). Golden sparkles fly past the finger during the press; they replace the water fill, which the finger was hiding. The success message and its star leave after 4 s (was 5 s) or on tap. The retry message stays until touched, or until the next stroke or undo.
- 2026-12-23: Hold the broom 1 s to clear (was 2 s). Tapping a result message closes it. The star leaves with the success message.
- 2026-12-22: Fullscreen on the practice screen only: a round button in the drawing area's bottom-right corner, above Skip, with the `expand` and `minimize-2` icons. The whole app goes fullscreen and stays so on other screens. The button is hidden where the browser can't do it. The app never enters fullscreen on its own. The ink survives the resize. A result message may cover the corner buttons.
- 2026-12-22: Undo sits bottom left and removes one stroke per tap, as many times as needed. It does not count as a new attempt. Clear is a round broom floating in the drawing area's bottom-left corner, cleared by a long press while water fills it, and it counts as a new attempt. A second finger during a stroke is ignored. After a success, Undo and Clear disappear and Next grows.
- 2026-12-21: The score is computed only when the child taps Check. Below the threshold, Check is greyed until the next stroke. On success, Skip disappears and Next widens with a short animation.
- 2026-12-21: The success message hides after 5 s or on tap.
- 2026-12-21: Users: a raised "+" in the top bar adds a child. A gear on each row opens that child's settings, where the name can be changed. Swipe left shows a trash button, and deleting asks the child's name to be typed.
- 2026-12-21: Settings belong to each child: order, threshold, characters, font, language, accent colour. No migration code: there are no users yet.
- 2026-12-21: Tapping the prompt letter opens a character picker, 26 characters per page.
- 2026-12-21: The prompt shows only "Écris un A", the letter in upper case. Success at 95 % by default, adjustable from 80 % to 99 %, with confetti and a jumping star.
- 2026-12-21: Language: French or English, chosen with flags. Without a choice, the app follows the browser.
- 2026-12-21: Font: Marelle LIGNES for the model, Marelle for grading. A custom font (file or URL) can replace it.
- 2026-12-21: Score: characters traced right on the first try over all characters, shown in the top bar.
