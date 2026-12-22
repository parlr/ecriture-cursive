import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import PracticeActions from './PracticeActions.vue'

const mountActions = (props) =>
  mount(PracticeActions, { props: { canCheck: true, canUndo: true, succeeded: false, ...props } })
const button = (wrapper, test) => wrapper.find(`[data-test=${test}]`)

describe('PracticeActions', () => {
  it('puts a wide check button between labelled undo and skip buttons', () => {
    const wrapper = mountActions()
    expect(wrapper.findAll('button').map((b) => b.attributes('data-test'))).toEqual(['undo', 'check', 'skip'])
    expect(wrapper.classes()).toContain('grid-cols-[24%_1fr_24%]')
    expect(button(wrapper, 'undo').text()).toBe('practice-session-undo')
    expect(button(wrapper, 'undo').find('svg').classes()).toContain('lucide-undo')
    expect(button(wrapper, 'skip').text()).toBe('practice-session-skip')
  })

  it('emits each action', async () => {
    const wrapper = mountActions()
    for (const action of ['undo', 'check', 'skip']) await button(wrapper, action).trigger('click')
    expect(Object.keys(wrapper.emitted())).toEqual(expect.arrayContaining(['undo', 'check', 'skip']))
  })

  it('disables check when there is nothing new to check', () => {
    const wrapper = mountActions({ canCheck: false })
    expect(button(wrapper, 'check').attributes('disabled')).toBeDefined()
  })

  it('disables undo when there is no stroke left', () => {
    const wrapper = mountActions({ canUndo: false })
    expect(button(wrapper, 'undo').attributes('disabled')).toBeDefined()
  })

  it('on success, drops undo and skip and widens the next button', async () => {
    const wrapper = mountActions({ succeeded: true })
    expect(button(wrapper, 'undo').exists()).toBe(false)
    expect(button(wrapper, 'skip').exists()).toBe(false)
    expect(button(wrapper, 'check').exists()).toBe(false)
    expect(wrapper.classes()).toContain('grid-cols-[0%_1fr_0%]')
    expect(button(wrapper, 'next').classes()).toContain('col-start-2')
    await button(wrapper, 'next').trigger('click')
    expect(wrapper.emitted('next')).toHaveLength(1)
  })
})
