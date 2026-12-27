// Turns untrusted JSON into a Card, or throws saying what is wrong with it.
import type { Card } from './card.ts'

const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/
const FIELDS = ['name', 'purpose', 'askers', 'receiver', 'folder', 'words', 'access', 'answers', 'minutesBetween']
// Control, direction and zero-width characters could make the words read differently from what is sent.
const HIDDEN = /[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u00ad\u061c\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]|[\u{e0000}-\u{e007f}]/u

export function isName(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 60 && NAME.test(value)
}

export function checkCard(value: unknown): Card {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new Error('a card must be an object')
  const card = value as Record<string, unknown>
  const extra = Object.keys(card).find(key => !FIELDS.includes(key))
  if (extra) throw new Error(`unknown field ${JSON.stringify(extra)}`)
  if (!isName(card.name)) throw new Error('name must be small letters, numbers and dashes, like push-the-files')
  if (!isName(card.folder)) throw new Error('folder must be a nickname, like gizmo')
  text(card, 'purpose', 200)
  text(card, 'words', 4000)
  if ((card.purpose as string).includes('\n')) throw new Error('purpose must be one line')
  names(card, 'askers')
  names(card, 'answers')
  if (card.receiver !== 'claude') throw new Error('receiver must be claude')
  if (card.access !== 'look-only') throw new Error('access must be look-only')
  const wait = card.minutesBetween
  if (typeof wait !== 'number' || !(wait >= 1 && wait <= 10080)) throw new Error('minutesBetween must be 1 to 10080')
  return card as Card
}

function text(card: Record<string, unknown>, field: string, longest: number): void {
  const value = card[field]
  if (typeof value !== 'string' || !value.trim()) throw new Error(`${field} is empty`)
  if (value.length > longest) throw new Error(`${field} is longer than ${longest} characters`)
  if (HIDDEN.test(value)) throw new Error(`${field} has hidden characters in it`)
}

function names(card: Record<string, unknown>, field: string): void {
  const value = card[field]
  if (!Array.isArray(value) || value.length === 0 || !value.every(isName)) throw new Error(`${field} must be a list of names`)
}
