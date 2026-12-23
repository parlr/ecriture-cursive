import { render, screen } from '@testing-library/vue'
import { flushPromises } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { setupApp } from '@/components/organisms/testing.js'
import StyleguideView from './StyleguideView.vue'

describe('StyleguideView', () => {
  it('shows every store-backed organism and every screen in a phone frame', async () => {
    const { plugins } = setupApp()
    render(StyleguideView, { global: { plugins } })
    await flushPromises()
    for (const name of ['LeaderboardBoard', 'PracticeSession', 'SettingsPanel', 'TopBar', 'UserDialog', 'WelcomeDialog']) {
      expect(screen.getByLabelText(name)).toBeInTheDocument()
    }
    expect(screen.getAllByLabelText('App')).toHaveLength(5)
    expect(localStorage.length).toBe(0)
  })
})
