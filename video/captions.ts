export type Language = 'fr' | 'en'
export type Text = Record<Language, string>
/** When a caption shows, in seconds. */
export type Cue = { start: number; end: number; text: Text }

const pad = (value: number, length = 2) => String(value).padStart(length, '0')

function timestamp(seconds: number, decimalMark: string) {
  const ms = Math.round(seconds * 1000)
  const clock = [ms / 3_600_000, (ms / 60_000) % 60, (ms / 1000) % 60].map((part) => pad(Math.floor(part)))
  return `${clock.join(':')}${decimalMark}${pad(ms % 1000, 3)}`
}

const timing = ({ start, end }: Cue, mark: string) => `${timestamp(start, mark)} --> ${timestamp(end, mark)}`

export const toSrt = (cues: Cue[], language: Language) =>
  cues.map((cue, i) => `${i + 1}\n${timing(cue, ',')}\n${cue.text[language]}\n`).join('\n')

export const toVtt = (cues: Cue[], language: Language) =>
  `WEBVTT\n\n${cues.map((cue) => `${timing(cue, '.')}\n${cue.text[language]}\n`).join('\n')}`
