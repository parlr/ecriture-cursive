import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ResultBadge from './ResultBadge.vue'

describe('ResultBadge', () => {
  it('shows the rounded percentage', () => {
    expect(mount(ResultBadge, { props: { score: 0.856 } }).text()).toBe('86 %')
  })

  it('has a success tone and a try-again tone', () => {
    expect(mount(ResultBadge, { props: { score: 0.97 } }).find('.bg-ok').exists()).toBe(true)
    expect(mount(ResultBadge, { props: { score: 0.5, tone: 'retry' } }).find('.bg-accent').exists()).toBe(true)
  })
})
