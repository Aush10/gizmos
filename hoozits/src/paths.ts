// Where hoozits keeps its files: the Hoozits folder in the user's home folder.
import { homedir } from 'node:os'
import { join } from 'node:path'

export const starterFolder = join(import.meta.dirname, '..', 'starter')

export function homeFolder(): string {
  return process.env.HOOZITS_HOME ?? join(homedir(), 'Hoozits')
}

export const paths = {
  cards: () => join(homeFolder(), 'cards'),
  answers: () => join(homeFolder(), 'answers.json'),
  approvals: () => join(homeFolder(), 'approvals.json'),
  settings: () => join(homeFolder(), 'settings.json'),
  jobs: () => join(homeFolder(), 'jobs'),
}
