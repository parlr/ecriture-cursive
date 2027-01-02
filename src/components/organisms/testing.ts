import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'

/** A fresh Pinia with empty storage, and a router with the app's route names. */
export function setupApp() {
  localStorage.clear()
  const pinia = createPinia()
  setActivePinia(pinia)
  const view = { template: '<div />' }
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'practice', component: view },
      { path: '/reglages', name: 'settings', component: view },
      { path: '/classement', name: 'leaderboard', component: view },
      { path: '/nouveautes', name: 'changelog', component: view },
      { path: '/soutenir', name: 'support', component: view },
    ],
  })
  return { pinia, router, plugins: [pinia, router] }
}
