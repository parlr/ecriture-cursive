import { afterEach, beforeEach, describe, expect, it, type Mock, vi } from 'vitest'
import { type EffectScope, effectScope } from 'vue'
import { tryFont } from '@/services/fontFaces.ts'
import { useFontTrial } from './useFontTrial.ts'

vi.mock('@/services/fontFaces.ts', () => ({ tryFont: vi.fn() }))

let answers: Record<string, { resolve: (family: string) => void; reject: (error: Error) => void }>
let scope: EffectScope
let trial: ReturnType<typeof useFontTrial>
let save: Mock<(font?: string) => void>
beforeEach(() => {
  answers = {}
  save = vi.fn()
  vi.mocked(tryFont).mockImplementation((url) => new Promise((resolve, reject) => (answers[url] = { resolve, reject })))
  scope = effectScope()
  trial = scope.run(useFontTrial)!
})
afterEach(() => scope.stop())

describe('useFontTrial', () => {
  it('saves the font once it works', async () => {
    const done = trial.tryThen('a', save)
    expect(trial.isLoading.value).toBe(true)
    answers.a.resolve('family')
    await done
    expect(save).toHaveBeenCalledTimes(1)
    expect(trial.isLoading.value).toBe(false)
    expect(trial.hasFailed.value).toBe(false)
  })

  it('saves nothing and tells when the font does not work', async () => {
    const done = trial.tryThen('a', save)
    answers.a.reject(new Error())
    await done
    expect(save).not.toHaveBeenCalled()
    expect(trial.hasFailed.value).toBe(true)
    expect(trial.isLoading.value).toBe(false)
  })

  it('saves only the last font asked for', async () => {
    const older = trial.tryThen('a', () => save('a'))
    const newer = trial.tryThen('b', () => save('b'))
    answers.b.resolve('family')
    answers.a.resolve('family')
    await Promise.all([older, newer])
    expect(save.mock.calls).toEqual([['b']])
  })

  it('saves nothing once the grown-up has left the settings', async () => {
    const done = trial.tryThen('a', save)
    scope.stop()
    answers.a.resolve('family')
    await done
    expect(save).not.toHaveBeenCalled()
  })
})
