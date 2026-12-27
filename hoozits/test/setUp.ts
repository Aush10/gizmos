// A fresh Hoozits folder for each test, with the stand-in for Claude and the starter card's folder set.
import { mkdirSync, mkdtempSync, readFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { approve, prepare } from '../src/cards/approvals.ts'
import { addStarters, readCard } from '../src/cards/cardStore.ts'
import { saveSettings, type Settings } from '../src/settings.ts'

export const starter = 'which-files-changed'

export function setUp(changes: Partial<Settings> = {}): { home: string; project: string; log: string } {
  const root = mkdtempSync(join(tmpdir(), 'hoozits-'))
  const home = join(root, 'home'), project = join(root, 'my project'), log = join(root, 'log')
  mkdirSync(project)
  process.env.HOOZITS_HOME = home
  process.env.STAND_IN_LOG = log
  delete process.env.STAND_IN_SAYS
  addStarters()
  saveSettings({
    paused: false, folders: { gizmo: project }, timeoutMinutes: 1,
    claudeCommand: [process.execPath, join(import.meta.dirname, 'stand-ins', 'claude.ts')], ...changes,
  })
  return { home, project, log }
}

export const switchOn = (name = starter) => approve(prepare(readCard(name)))

export function received(log: string): { words: string; args: string[]; cwd: string }[] {
  return existsSync(log) ? readFileSync(log, 'utf8').trim().split('\n').map(line => JSON.parse(line)) : []
}
