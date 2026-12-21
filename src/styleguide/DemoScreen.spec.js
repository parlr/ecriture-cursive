import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it } from 'vitest'
import WelcomeDialog from '@/components/organisms/WelcomeDialog.vue'
import DemoScreen from './DemoScreen.vue'

beforeEach(() => localStorage.clear())

describe('DemoScreen', () => {
  it('shows the component inside a phone frame, with its own demo data', async () => {
    const wrapper = mount(DemoScreen, { props: { component: WelcomeDialog }, attachTo: document.body })
    await flushPromises()
    expect(wrapper.find('[role=dialog]').exists()).toBe(true)
    expect(wrapper.attributes('aria-label')).toBe('WelcomeDialog')
    wrapper.unmount()
  })

  it('removes the demo when it leaves the page', async () => {
    const wrapper = mount(DemoScreen, { props: { component: WelcomeDialog }, attachTo: document.body })
    await flushPromises()
    wrapper.unmount()
    expect(document.querySelector('[role=dialog]')).toBeNull()
  })
})
