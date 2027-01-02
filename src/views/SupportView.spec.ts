import { render, screen } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import SupportView from './SupportView.vue'

describe('SupportView', () => {
  it('says why to support the app', () => {
    render(SupportView)
    expect(screen.getByRole('heading', { level: 1, name: 'support-view-title' })).toBeInTheDocument()
    expect(screen.getByText('support-view-text')).toBeInTheDocument()
  })

  it('offers Ko-fi first, then GitHub Sponsors', () => {
    render(SupportView)
    expect(screen.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
      'https://ko-fi.com/edouard_lopez',
      'https://github.com/sponsors/edouard-lopez',
    ])
  })

  it('tells what each platform needs', () => {
    render(SupportView)
    expect(screen.getByRole('link', { name: 'support-view-kofi support-view-kofi-hint' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'support-view-github support-view-github-hint' })).toBeInTheDocument()
  })
})
