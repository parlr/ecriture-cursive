import { render, screen } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import ChangelogView from './ChangelogView.vue'

describe('ChangelogView', () => {
  it('translates every entry, newest first', () => {
    render(ChangelogView)
    expect(screen.getAllByText(/^changelog-view-entry-/).map((entry) => entry.textContent.trim())).toEqual([
      'changelog-view-entry-0-17-1',
      'changelog-view-entry-0-17-0',
      'changelog-view-entry-0-16-1',
      'changelog-view-entry-0-16-0',
      'changelog-view-entry-0-15-0',
      'changelog-view-entry-0-14-0',
      'changelog-view-entry-0-13-2',
      'changelog-view-entry-0-13-1',
      'changelog-view-entry-0-13-0',
      'changelog-view-entry-0-12-0',
      'changelog-view-entry-0-11-0',
      'changelog-view-entry-0-10-0',
      'changelog-view-entry-0-9-1',
      'changelog-view-entry-0-9-0',
      'changelog-view-entry-0-8-0',
      'changelog-view-entry-0-7-0',
      'changelog-view-entry-0-6-0',
      'changelog-view-entry-0-5-0',
      'changelog-view-entry-0-4-0',
      'changelog-view-entry-0-3-0',
      'changelog-view-entry-0-2-0',
      'changelog-view-entry-0-1-0',
    ])
  })
})
