import type { User } from '../domain/users.ts'
import type { DemoSeed } from './createDemoApp.ts'

// Sample children and scores for the styleguide. They never reach the device's storage.
export const DEMO_USERS: { users: User[]; currentId: string } = {
  users: [
    { id: 'ulysse', name: 'Ulysse', firstTry: 12, total: 15 },
    { id: 'lea', name: 'Léa', firstTry: 9, total: 10 },
    { id: 'noe', name: 'Noé', firstTry: 3, total: 9 },
  ],
  currentId: 'ulysse',
}

export const WITH_USERS: DemoSeed = { users: DEMO_USERS }
export const FIRST_VISIT: DemoSeed = {}
