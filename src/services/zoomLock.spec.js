import { afterEach, describe, expect, it } from 'vitest'
import { lockZoom } from './zoomLock.js'

let unlock = () => {}
afterEach(() => unlock())

const gesture = () => {
  const event = new Event('gesturestart', { cancelable: true })
  document.dispatchEvent(event)
  return event
}

describe('lockZoom', () => {
  it('stops the Safari pinch gesture', () => {
    unlock = lockZoom(document)
    expect(gesture().defaultPrevented).toBe(true)
  })

  it('can be undone', () => {
    lockZoom(document)()
    expect(gesture().defaultPrevented).toBe(false)
  })
})
