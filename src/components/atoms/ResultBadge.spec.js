import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ResultBadge from './ResultBadge.vue'

describe('ResultBadge', () => {
  it('shows the rounded percentage', () => {
    expect(mount(ResultBadge, { props: { score: 0.856 } }).text()).toBe('86 %')
  })
})
