import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { setupApp } from '@/components/organisms/testing.js'
import StyleguideView from './StyleguideView.vue'

describe('StyleguideView', () => {
  it('shows every store-backed organism and every screen in a phone frame', async () => {
    const { plugins } = setupApp()
    const wrapper = mount(StyleguideView, { global: { plugins }, attachTo: document.body })
    await flushPromises()
    const frames = wrapper.findAll('[aria-label]').map((f) => f.attributes('aria-label'))
    for (const name of ['LeaderboardBoard', 'PracticeSession', 'SettingsPanel', 'TopBar', 'UserDialog', 'WelcomeDialog']) {
      expect(frames).toContain(name)
    }
    expect(frames.filter((f) => f === 'App')).toHaveLength(5)
    expect(localStorage.length).toBe(0)
    wrapper.unmount()
  })
})
