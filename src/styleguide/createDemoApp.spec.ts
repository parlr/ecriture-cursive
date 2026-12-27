import { within } from '@testing-library/vue'
import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import App from '@/App.vue'
import { createDemoApp } from './createDemoApp.ts'

let host: HTMLElement
beforeEach(() => {
  localStorage.clear()
  host = document.createElement('div')
  document.body.append(host)
})
afterEach(() => host.remove())

const seed = {
  users: { users: [{ id: 'u', name: 'Ulysse', firstTry: 12, total: 15 }], currentId: 'u' },
}

describe('createDemoApp', () => {
  it('shows a screen with demo data, in the requested language', async () => {
    const app = await createDemoApp(App, { seed, route: '/reglages', locale: 'en' })
    app.mount(host)
    await flushPromises()
    expect(within(host).getByRole('banner')).toHaveTextContent('Ulysse')
    expect(within(host).getByText('Level to succeed')).toBeInTheDocument()
    app.unmount()
  })

  it('leaves the real data of the device alone', async () => {
    const app = await createDemoApp(App, { seed, route: '/' })
    app.mount(host)
    await flushPromises()
    expect(localStorage.length).toBe(0)
    app.unmount()
  })
})
