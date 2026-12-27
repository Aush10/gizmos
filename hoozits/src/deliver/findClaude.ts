// Finds the Claude Code program. On Windows the npm version is a .cmd file, which can't be started
// safely without a shell, so this looks for the real .exe behind it.
import { existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { delimiter, join } from 'node:path'

export function findClaude(): string[] {
  const windows = process.platform === 'win32'
  const program = windows ? 'claude.exe' : 'claude'
  const folders = [...(process.env.PATH ?? '').split(delimiter).filter(Boolean), join(homedir(), '.local', 'bin')]
  if (windows && process.env.APPDATA) folders.push(join(process.env.APPDATA, 'npm'))
  for (const folder of folders) {
    const places = [join(folder, program)]
    if (windows) places.push(join(folder, 'node_modules', '@anthropic-ai', 'claude-code', 'bin', program))
    const found = places.find(place => existsSync(place))
    if (found) return [found]
  }
  throw new Error('Claude Code was not found on this computer. Install it, or set claudeCommand in settings.json.')
}
