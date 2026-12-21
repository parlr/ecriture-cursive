import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import PracticeActions from './PracticeActions.vue'

const mountActions = (props) => mount(PracticeActions, { props: { canCheck: true, succeeded: false, ...props } })
const button = (wrapper, test) => wrapper.find(`[data-test=${test}]`)

describe('PracticeActions', () => {
  it('puts a wide check button between two small clear and skip buttons', () => {
    const wrapper = mountActions()
    expect(wrapper.findAll('button').map((b) => b.attributes('data-test'))).toEqual(['clear', 'check', 'skip'])
    expect(wrapper.classes()).toContain('grid-cols-[15%_1fr_15%]')
    expect(button(wrapper, 'clear').attributes('aria-label')).toBe('practice-session-clear')
    expect(button(wrapper, 'skip').attributes('aria-label')).toBe('practice-session-skip')
  })

  it('emits each action', async () => {
    const wrapper = mountActions()
    for (const action of ['clear', 'check', 'skip']) await button(wrapper, action).trigger('click')
    expect(Object.keys(wrapper.emitted())).toEqual(expect.arrayContaining(['clear', 'check', 'skip']))
  })

  it('disables check when there is nothing new to check', () => {
    const wrapper = mountActions({ canCheck: false })
    expect(button(wrapper, 'check').attributes('disabled')).toBeDefined()
  })

  it('on success, drops skip and widens the next button', async () => {
    const wrapper = mountActions({ succeeded: true })
    expect(button(wrapper, 'skip').exists()).toBe(false)
    expect(button(wrapper, 'check').exists()).toBe(false)
    expect(wrapper.classes()).toContain('grid-cols-[15%_1fr_0%]')
    await button(wrapper, 'next').trigger('click')
    expect(wrapper.emitted('next')).toHaveLength(1)
  })
})
