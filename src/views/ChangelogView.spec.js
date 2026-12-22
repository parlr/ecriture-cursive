import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ChangelogView from './ChangelogView.vue'

describe('ChangelogView', () => {
  it('translates every entry, newest first', () => {
    const items = mount(ChangelogView).findAll('li')
    expect(items.map((li) => li.find('p:last-child').text())).toEqual([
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
