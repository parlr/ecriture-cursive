import { render, screen } from '@testing-library/vue'
import { flushPromises } from '@vue/test-utils'
import { beforeEach, describe, expect, it } from 'vitest'
import WelcomeDialog from '@/components/organisms/WelcomeDialog.vue'
import DemoScreen from './DemoScreen.vue'

beforeEach(() => localStorage.clear())

describe('DemoScreen', () => {
  it('shows the component inside a phone frame, with its own demo data', async () => {
    render(DemoScreen, { props: { component: WelcomeDialog } })
    await flushPromises()
    expect(screen.getByLabelText('WelcomeDialog')).toContainElement(screen.getByRole('dialog'))
  })

  it('removes the demo when it leaves the page', async () => {
    const { unmount } = render(DemoScreen, { props: { component: WelcomeDialog } })
    await flushPromises()
    unmount()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
