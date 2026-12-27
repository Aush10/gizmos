// The canned answers. A receiving AI can only pick one of these by name.
import { readJsonOr } from '../jsonFile.ts'
import { paths } from '../paths.ts'
import type { Card } from './card.ts'

export function allAnswers(): Record<string, string> {
  return readJsonOr<Record<string, string>>(paths.answers(), {})
}

/** The answers one card allows, with their wording. */
export function answersFor(card: Card): Record<string, string> {
  const all = allAnswers()
  return Object.fromEntries(card.answers.map(name => {
    if (!Object.hasOwn(all, name) || typeof all[name] !== 'string') throw new Error(`there is no canned answer called ${name}`)
    return [name, all[name]]
  }))
}
