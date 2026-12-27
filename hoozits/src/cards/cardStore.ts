// The cards on disk, one file each.
import { copyFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Card } from './card.ts'
import { checkCard, isName } from './checkCard.ts'
import { readJson } from '../jsonFile.ts'
import { paths, starterFolder } from '../paths.ts'

const cardFile = (name: string) => join(paths.cards(), `${name}.json`)

/** First start: copy the starter cards and answers in. The cards still have to be approved. */
export function addStarters(): void {
  if (!existsSync(paths.cards())) {
    mkdirSync(paths.cards(), { recursive: true })
    const from = join(starterFolder, 'cards')
    for (const file of readdirSync(from)) copyFileSync(join(from, file), join(paths.cards(), file))
  }
  if (!existsSync(paths.answers())) copyFileSync(join(starterFolder, 'answers.json'), paths.answers())
}

export function cardNames(): string[] {
  if (!existsSync(paths.cards())) return []
  return readdirSync(paths.cards()).filter(file => file.endsWith('.json')).map(file => file.slice(0, -5)).filter(isName).sort()
}

export function readCard(name: string): Card {
  if (!isName(name)) throw new Error('not a hoozit name')
  const card = checkCard(readJson(cardFile(name)))
  if (card.name !== name) throw new Error('the name in the card does not match its file')
  return card
}

/** Adds a suggested card. Never replaces one that is already there. */
export function addCard(card: Card): void {
  mkdirSync(paths.cards(), { recursive: true })
  if (cardNames().length >= 200) throw new Error('the bin is full')
  writeFileSync(cardFile(card.name), JSON.stringify(card, null, 2) + '\n', { flag: 'wx' })
}
