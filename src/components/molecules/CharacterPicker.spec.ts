import { fireEvent, render, screen, within } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import CharacterPicker from './CharacterPicker.vue'

const groups = {
  uppercase: false,
  lowercase: true,
  digits: false,
  chinese: false,
  hiragana: false,
  katakana: false,
  hangul: false,
}
const props = { characters: 'abc', groups }

describe('CharacterPicker', () => {
  it('emits a group toggle', async () => {
    const { emitted } = render(CharacterPicker, { props })
    await userEvent.click(screen.getByRole('button', { name: 'character-picker-digits' }))
    expect(emitted('toggle-group')).toEqual([['digits', true]])
  })

  it('offers the other scripts as a group of their own', () => {
    render(CharacterPicker, { props })
    const scripts = within(screen.getByRole('group', { name: 'character-picker-scripts' }))
    expect(scripts.getAllByRole('button').map((b) => b.textContent.trim())).toEqual([
      'character-picker-chinese',
      'character-picker-hiragana',
      'character-picker-katakana',
      'character-picker-hangul',
    ])
  })

  it('emits a script toggle, pressed when the whole script is in the list', async () => {
    const { emitted } = render(CharacterPicker, { props: { ...props, groups: { ...groups, hangul: true } } })
    expect(screen.getByRole('button', { name: 'character-picker-hangul', pressed: true })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'character-picker-chinese' }))
    expect(emitted('toggle-group')).toEqual([['chinese', true]])
  })

  it('emits the edited list', async () => {
    const { emitted } = render(CharacterPicker, { props })
    await fireEvent.update(screen.getByRole('textbox', { name: 'character-picker-list' }), 'abcé')
    expect(emitted('update:characters')).toEqual([['abcé']])
  })
})
