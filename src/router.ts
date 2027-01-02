import { createMemoryHistory, createRouter, createWebHashHistory } from 'vue-router'
import LeaderboardView from './views/LeaderboardView.vue'
import PracticeView from './views/PracticeView.vue'
import SettingsView from './views/SettingsView.vue'

// Hash history works on GitHub Pages and in a future native wrapper without server rewrites.
export function createAppRouter(history: 'hash' | 'memory' = 'hash') {
  return createRouter({
    history: history === 'memory' ? createMemoryHistory() : createWebHashHistory(),
    routes: [
      { path: '/', name: 'practice', component: PracticeView },
      { path: '/reglages', name: 'settings', component: SettingsView },
      { path: '/classement', name: 'leaderboard', component: LeaderboardView },
      { path: '/nouveautes', name: 'changelog', component: () => import('./views/ChangelogView.vue') },
      { path: '/soutenir', name: 'support', component: () => import('./views/SupportView.vue') },
      { path: '/styleguide', name: 'styleguide', component: () => import('./views/StyleguideView.vue') },
    ],
  })
}
