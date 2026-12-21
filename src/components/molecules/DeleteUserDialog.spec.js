import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import DeleteUserDialog from './DeleteUserDialog.vue'

const mountDialog = () => mount(DeleteUserDialog, { props: { name: 'Léa' } })
const confirm = (wrapper) => wrapper.find('[data-test=confirm-delete]')

describe('DeleteUserDialog', () => {
  it('asks to type the name to confirm', () => {
    const wrapper = mountDialog()
    expect(wrapper.find('[role=alertdialog]').exists()).toBe(true)
    expect(wrapper.text()).toContain('delete-user-dialog-title(Léa)')
    expect(confirm(wrapper).attributes('disabled')).toBeDefined()
  })

  it('confirms only once the exact name is typed', async () => {
    const wrapper = mountDialog()
    await wrapper.find('input').setValue('Lea')
    expect(confirm(wrapper).attributes('disabled')).toBeDefined()
    await wrapper.find('input').setValue(' Léa ')
    expect(confirm(wrapper).attributes('disabled')).toBeUndefined()
    await wrapper.find('form').trigger('submit')
    expect(wrapper.emitted('confirm')).toHaveLength(1)
  })

  it('does not confirm a wrong name on submit', async () => {
    const wrapper = mountDialog()
    await wrapper.find('input').setValue('Noé')
    await wrapper.find('form').trigger('submit')
    expect(wrapper.emitted('confirm')).toBeUndefined()
  })

  it('cancels', async () => {
    const wrapper = mountDialog()
    await wrapper.find('[data-test=cancel-delete]').trigger('click')
    expect(wrapper.emitted('cancel')).toHaveLength(1)
  })
})
