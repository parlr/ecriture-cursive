import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import NameForm from './NameForm.vue'

describe('NameForm', () => {
  it('submits the typed name', async () => {
    const wrapper = mount(NameForm, { props: { submitKey: 'go' } })
    await wrapper.find('input').setValue('Ulysse')
    await wrapper.find('form').trigger('submit')
    expect(wrapper.emitted('submit')).toEqual([['Ulysse']])
  })

  it('does not submit a blank name', async () => {
    const wrapper = mount(NameForm, { props: { submitKey: 'go' } })
    await wrapper.find('input').setValue('  ')
    await wrapper.find('form').trigger('submit')
    expect(wrapper.emitted('submit')).toBeUndefined()
  })

  it('clears the field after submit when asked', async () => {
    const wrapper = mount(NameForm, { props: { submitKey: 'go', clearOnSubmit: true } })
    await wrapper.find('input').setValue('Léa')
    await wrapper.find('form').trigger('submit')
    expect(wrapper.find('input').element.value).toBe('')
  })
})
