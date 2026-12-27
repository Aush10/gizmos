// One time a hoozit was asked for, kept as a file. The details are for the user and never go to the asking AI.
import { randomBytes } from 'node:crypto'
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { readJson, writeJson } from '../jsonFile.ts'
import { paths } from '../paths.ts'

export type Job = {
  ticket: string
  hoozit: string
  asker: string
  folder: string
  startedAt: string
  giveUpAt: string
  finishedAt?: string
  /** What the asking AI is told. */
  reply?: string
  /** What only the user sees. */
  details?: string
}

const TICKET = /^[0-9]{13}-[0-9a-f]{12}$/
const jobFile = (ticket: string) => join(paths.jobs(), `${ticket}.json`)

export const newTicket = () => `${Date.now()}-${randomBytes(6).toString('hex')}`

export function saveJob(job: Job): void {
  writeJson(jobFile(job.ticket), job)
}

export function readJob(ticket: string): Job | undefined {
  if (!TICKET.test(ticket) || !existsSync(jobFile(ticket))) return undefined
  return readJson(jobFile(ticket)) as Job
}

/** Newest first. */
export function recentJobs(most: number): Job[] {
  if (!existsSync(paths.jobs())) return []
  const tickets = readdirSync(paths.jobs()).map(file => file.replace(/\.json$/, '')).filter(ticket => TICKET.test(ticket))
  return tickets.sort().reverse().slice(0, most).flatMap(ticket => readJob(ticket) ?? [])
}

export const isRunning = (job: Job) => !job.finishedAt && Date.parse(job.giveUpAt) > Date.now()
