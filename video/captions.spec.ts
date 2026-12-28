import { describe, expect, it } from 'vitest'
import { toSrt, toVtt, type Cue } from './captions.ts'

const cues: Cue[] = [
  { start: 0, end: 2.5, text: { fr: 'Bonjour', en: 'Hello' } },
  { start: 61.04, end: 3661.5, text: { fr: 'Au revoir', en: 'Bye' } },
]

describe('captions', () => {
  it('numbers each SRT cue and uses a comma in times', () => {
    expect(toSrt(cues, 'fr')).toBe(
      '1\n00:00:00,000 --> 00:00:02,500\nBonjour\n\n2\n00:01:01,040 --> 01:01:01,500\nAu revoir\n',
    )
  })

  it('starts VTT with its header and uses a dot in times', () => {
    expect(toVtt(cues.slice(0, 1), 'en')).toBe('WEBVTT\n\n00:00:00.000 --> 00:00:02.500\nHello\n')
  })
})
