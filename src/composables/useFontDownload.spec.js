import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope } from 'vue'
import { embedFont } from '@/services/fontFaces.js'
import { useFontDownload } from './useFontDownload.js'

vi.mock('@/services/fontFaces.js', () => ({ embedFont: vi.fn() }))

let answers
let scope
let fontDownload
let save
beforeEach(() => {
  answers = {}
  save = vi.fn()
  embedFont.mockImplementation((url) => new Promise((resolve, reject) => (answers[url] = { resolve, reject })))
  scope = effectScope()
  fontDownload = scope.run(useFontDownload)
})
afterEach(() => scope.stop())

describe('useFontDownload', () => {
  it('saves the font once it works', async () => {
    const done = fontDownload.download('a', save)
    expect(fontDownload.isLoading.value).toBe(true)
    answers.a.resolve('data:a')
    await done
    expect(save).toHaveBeenCalledWith('data:a')
    expect(fontDownload.isLoading.value).toBe(false)
    expect(fontDownload.hasFailed.value).toBe(false)
  })

  it('saves nothing and tells when the font does not work', async () => {
    const done = fontDownload.download('a', save)
    answers.a.reject(new Error())
    await done
    expect(save).not.toHaveBeenCalled()
    expect(fontDownload.hasFailed.value).toBe(true)
    expect(fontDownload.isLoading.value).toBe(false)
  })

  it('saves only the last font asked for', async () => {
    const older = fontDownload.download('a', save)
    const newer = fontDownload.download('b', save)
    answers.b.resolve('data:b')
    answers.a.resolve('data:a')
    await Promise.all([older, newer])
    expect(save.mock.calls).toEqual([['data:b']])
  })

  it('saves nothing once the grown-up has left the settings', async () => {
    const done = fontDownload.download('a', save)
    scope.stop()
    answers.a.resolve('data:a')
    await done
    expect(save).not.toHaveBeenCalled()
  })
})
