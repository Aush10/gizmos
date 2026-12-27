// What one hoozit card holds.
export type Card = {
  name: string
  /** What the asking AI is told this hoozit is for. */
  purpose: string
  askers: string[]
  receiver: 'claude'
  /** A folder nickname. The real path is in the user's settings. */
  folder: string
  /** The exact words the receiving AI gets. */
  words: string
  access: 'look-only'
  /** How it can end, for the user's history: names of canned answers from answers.json. */
  answers: string[]
  minutesBetween: number
}
