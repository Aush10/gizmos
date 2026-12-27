// Which cards the user has switched on. An approval covers the whole card, its answers and its real folder,
// so a change to any of them switches the card off until the user approves it again.
import { createHash } from 'node:crypto'
import { answersFor } from './answers.ts'
import type { Card } from './card.ts'
import { cardNames, readCard } from './cardStore.ts'
import { readJsonOr, writeJson } from '../jsonFile.ts'
import { paths } from '../paths.ts'
import { readSettings } from '../settings.ts'

export type ReadyCard = { card: Card; folder: string; answers: Record<string, string>; fingerprint: string }

export function prepare(card: Card): ReadyCard {
  const folders = readSettings().folders
  if (!Object.hasOwn(folders, card.folder)) throw new Error(`no folder is set for ${card.folder}`)
  const folder = folders[card.folder]
  const answers = answersFor(card)
  const sorted = Object.entries(card).sort(([a], [b]) => (a < b ? -1 : 1))
  const fingerprint = createHash('sha256').update(JSON.stringify([sorted, folder, Object.entries(answers)])).digest('hex')
  return { card, folder, answers, fingerprint }
}

const readApprovals = () => readJsonOr<Record<string, string>>(paths.approvals(), {})

/** Takes the prepared card the user was shown, so what gets approved is exactly what they read. */
export function approve(ready: ReadyCard): void {
  writeJson(paths.approvals(), { ...readApprovals(), [ready.card.name]: ready.fingerprint })
}

export function switchOff(name: string): void {
  const approvals = readApprovals()
  delete approvals[name]
  writeJson(paths.approvals(), approvals)
}

/** The card if it is on, or undefined if it is missing, damaged, not approved or changed since. */
export function approvedCard(name: string): ReadyCard | undefined {
  try {
    const ready = prepare(readCard(name))
    const approvals = readApprovals()
    return Object.hasOwn(approvals, name) && approvals[name] === ready.fingerprint ? ready : undefined
  } catch {
    return undefined
  }
}

export function approvedFor(asker: string): Card[] {
  return cardNames().flatMap(name => approvedCard(name)?.card ?? []).filter(card => card.askers.includes(asker))
}
