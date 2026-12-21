import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import App from '../src/App.vue'
import { createAppRouter } from '../src/router.js'
import { setupApp } from '../src/components/organisms/testing.js'

async function mountApp() {
  const { pinia } = setupApp()
  const router = createAppRouter('memory')
  router.push('/')
  await router.isReady()
  const wrapper = mount(App, { global: { plugins: [pinia, router] } })
  await flushPromises()
  return wrapper
}

describe('App', () => {
  it('asks for a name on the first visit', async () => {
    const wrapper = await mountApp()
    expect(wrapper.find('[role=dialog]').text()).toContain('welcome-dialog-title')
  })

  it('opens practice once a name is given', async () => {
    const wrapper = await mountApp()
    await wrapper.find('[role=dialog] input').setValue('Ulysse')
    await wrapper.find('[role=dialog] form').trigger('submit')
    expect(wrapper.find('header').text()).toContain('Ulysse')
    expect(wrapper.find('canvas[aria-label]').exists()).toBe(true)
  })
})
