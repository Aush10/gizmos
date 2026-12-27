// Lists every card, and switches one on or off after the user has read it.
import { statSync } from 'node:fs'
import { resolve } from 'node:path'
import { approve, approvedCard, prepare, switchOff } from '../cards/approvals.ts'
import { cardNames, readCard } from '../cards/cardStore.ts'
import { readSettings, saveSettings } from '../settings.ts'
import { describeCard } from './describeCard.ts'

export type Ask = (question: string) => Promise<string>

export async function reviewCards(ask: Ask): Promise<void> {
  const names = cardNames()
  names.forEach((name, index) => console.log(`  ${index + 1}. [${approvedCard(name) ? 'on ' : 'off'}] ${name}`))
  const name = names[Number(await ask('\nNumber to open (Enter to go back): ')) - 1]
  if (!name) return
  if (approvedCard(name)) {
    console.log(`\n${describeCard(prepare(readCard(name)))}\n`)
    if ((await ask('This one is on. Type off to switch it off: ')).toLowerCase() === 'off') switchOff(name)
    return
  }
  try {
    const card = readCard(name)
    if (!(await folderIsSet(card.folder, ask))) return
    const ready = prepare(card)
    console.log(`\n${describeCard(ready)}\n`)
    if ((await ask('Type yes to switch it on: ')).toLowerCase() !== 'yes') return console.log('Left off.')
    approve(ready)
    console.log(`${name} is on.`)
  } catch (error) {
    console.log(`That card has a problem: ${(error as Error).message}`)
  }
}

async function folderIsSet(nickname: string, ask: Ask): Promise<boolean> {
  const settings = readSettings()
  if (Object.hasOwn(settings.folders, nickname)) return true
  const typed = (await ask(`Where is the "${nickname}" folder on this computer? Paste its path: `)).replace(/^"|"$/g, '')
  if (!typed || !statSync(typed, { throwIfNoEntry: false })?.isDirectory()) {
    console.log("That folder wasn't found.")
    return false
  }
  saveSettings({ ...settings, folders: { ...settings.folders, [nickname]: resolve(typed) } })
  return true
}
