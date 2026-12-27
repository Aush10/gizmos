// The user's menu: read and approve hoozits, see what happened, pause everything, connect Codex.
import { join } from 'node:path'
import { createInterface } from 'node:readline/promises'
import { reviewCards } from '../admin/reviewCards.ts'
import { showHistory } from '../admin/showHistory.ts'
import { addStarters } from '../cards/cardStore.ts'
import { homeFolder } from '../paths.ts'
import { readSettings, saveSettings } from '../settings.ts'

// Approving is for a person at a keyboard, so piped-in answers are refused.
if (!process.stdin.isTTY || !process.stdout.isTTY) {
  console.error('Open this in a terminal window.')
  process.exit(1)
}
addStarters()
const input = createInterface({ input: process.stdin, output: process.stdout })
const ask = async (question: string) => (await input.question(question)).trim()

for (;;) {
  const settings = readSettings()
  console.log(`\nHoozits ${settings.paused ? '(paused)' : ''}\n  1. Read hoozits and switch them on or off\n  2. See what happened`)
  console.log(`  3. ${settings.paused ? 'Resume' : 'Pause everything'}\n  4. Connect Codex\n  5. Quit`)
  const choice = await ask('\nPick a number: ')
  console.log()
  if (choice === '1') await reviewCards(ask)
  if (choice === '2') showHistory()
  if (choice === '3') saveSettings({ ...settings, paused: !settings.paused })
  if (choice === '4') {
    console.log('Paste this into a terminal once, then restart Codex:\n')
    console.log(`codex mcp add hoozits -- node "${join(import.meta.dirname, 'server.ts')}" codex`)
    console.log(`\nYour hoozits are kept in ${homeFolder()}`)
  }
  if (choice === '5') break
}
input.close()
