// One time a hoozit was sent, kept as a file. Only the user sees how it went; nothing goes back to the asking AI.
import { randomBytes } from 'node:crypto'
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { readJson, writeJson } from '../jsonFile.ts'
import { paths } from '../paths.ts'

export type Job = {
  id: string
  hoozit: string
  asker: string
  folder: string
  startedAt: string
  giveUpAt: string
  finishedAt?: string
  /** How it ended: one of the card's canned answers, or that it broke. */
  answer?: string
  details?: string
}

const ID = /^[0-9]{13}-[0-9a-f]{12}$/
const jobFile = (id: string) => join(paths.jobs(), `${id}.json`)

export const newId = () => `${Date.now()}-${randomBytes(6).toString('hex')}`

export function saveJob(job: Job): void {
  writeJson(jobFile(job.id), job)
}

export function readJob(id: string): Job | undefined {
  if (!ID.test(id) || !existsSync(jobFile(id))) return undefined
  return readJson(jobFile(id)) as Job
}

/** Newest first. */
export function recentJobs(most: number): Job[] {
  if (!existsSync(paths.jobs())) return []
  const ids = readdirSync(paths.jobs()).map(file => file.replace(/\.json$/, '')).filter(id => ID.test(id))
  return ids.sort().reverse().slice(0, most).flatMap(id => readJob(id) ?? [])
}

export const isRunning = (job: Job) => !job.finishedAt && Date.parse(job.giveUpAt) > Date.now()
