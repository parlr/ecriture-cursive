import { fireEvent, render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import CharacterPicker from './CharacterPicker.vue'

const props = { characters: 'abc', groups: { uppercase: false, lowercase: true, digits: false } }

describe('CharacterPicker', () => {
  it('emits a group toggle', async () => {
    const { emitted } = render(CharacterPicker, { props })
    await userEvent.click(screen.getByRole('button', { name: 'character-picker-digits' }))
    expect(emitted('toggle-group')).toEqual([['digits', true]])
  })

  it('emits the edited list', async () => {
    const { emitted } = render(CharacterPicker, { props })
    await fireEvent.update(screen.getByRole('textbox', { name: 'character-picker-list' }), 'abcé')
    expect(emitted('update:characters')).toEqual([['abcé']])
  })
})
