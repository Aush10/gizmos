// The user's own settings: the pause switch, where each named folder is, and how to start Claude.
import { paths } from './paths.ts'
import { readJsonOr, writeJson } from './jsonFile.ts'

export type Settings = {
  paused: boolean
  folders: Record<string, string>
  /** Only needed when hoozits can't find Claude Code by itself: the program, then any arguments. */
  claudeCommand?: string[]
  /** How long one run may take before it counts as broken. */
  timeoutMinutes: number
}

const defaults: Settings = { paused: false, folders: {}, timeoutMinutes: 10 }

export function readSettings(): Settings {
  return { ...defaults, ...readJsonOr<Partial<Settings>>(paths.settings(), {}) }
}

export function saveSettings(settings: Settings): void {
  writeJson(paths.settings(), settings)
}
