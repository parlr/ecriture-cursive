import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import PracticePrompt from './PracticePrompt.vue'

describe('PracticePrompt', () => {
  it('asks to write the letter, which is a button', () => {
    const wrapper = mount(PracticePrompt, { props: { letter: 'A' } })
    expect(wrapper.find('h2').text()).toContain('practice-session-prompt')
    const button = wrapper.find('button')
    expect(button.text()).toContain('A')
    expect(button.attributes()).toMatchObject({
      'aria-haspopup': 'dialog',
      'aria-label': 'practice-prompt-change(A)',
    })
  })

  it('keeps the words around the letter from the translation', () => {
    const $i18n = (key, letter) => `Écris un « ${letter} »`
    const wrapper = mount(PracticePrompt, { props: { letter: 'B' }, global: { mocks: { $i18n } } })
    expect(wrapper.find('h2').text().replace(/\s+/g, ' ')).toBe('Écris un « B »')
  })

  it('looks like a raised button, not a link', () => {
    const classes = mount(PracticePrompt, { props: { letter: 'A' } }).find('button').classes()
    expect(classes).toEqual(expect.arrayContaining(['bg-white', 'border-primary', 'shadow-raised']))
    expect(classes).not.toContain('underline')
  })

  it('asks to pick another character when the letter is clicked', async () => {
    const wrapper = mount(PracticePrompt, { props: { letter: 'A' } })
    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('pick')).toHaveLength(1)
  })
})
