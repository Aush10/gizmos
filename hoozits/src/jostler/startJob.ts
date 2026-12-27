// The Jostler: checks that a request is allowed, then hands the stored words to the receiving AI.
import { mkdirSync, rmdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { approvedCard, type ReadyCard } from '../cards/approvals.ts'
import { checkReady, runClaude, type Outcome } from '../deliver/runClaude.ts'
import { paths } from '../paths.ts'
import { readSettings } from '../settings.ts'
import { isRunning, newId, recentJobs, saveJob, type Job } from './job.ts'
import { replies } from './replies.ts'

export const BROKEN = 'That hoozit is broken.'

export type Started = { job: string; finished: Promise<void> } | { refused: string }

export function startJob(name: string, asker: string): Started {
  const settings = readSettings()
  if (settings.paused) return { refused: replies.paused }
  const ready = approvedCard(name)
  if (!ready || !ready.card.askers.includes(asker)) return { refused: replies.unknown }

  const minutes = settings.timeoutMinutes
  const now = Date.now()
  const job: Job = {
    id: newId(), hoozit: name, asker, folder: ready.folder,
    startedAt: new Date(now).toISOString(), giveUpAt: new Date(now + minutes * 60_000 + 10_000).toISOString(),
  }
  // Several copies of hoozits can be open at once, so checking and claiming happen behind one lock.
  const claimed = withLock(() => {
    const jobs = recentJobs(500)
    if (jobs.some(other => other.hoozit === name && now - Date.parse(other.startedAt) < ready.card.minutesBetween * 60_000)) return replies.tooSoon
    if (jobs.some(other => other.folder === job.folder && isRunning(other))) return replies.busy
    saveJob(job)
    return undefined
  })
  if (claimed) return { refused: claimed }
  try {
    checkReady(ready)
  } catch (error) {
    saveJob({ ...job, finishedAt: new Date().toISOString(), answer: BROKEN, details: (error as Error).message })
    return { refused: replies.notSent }
  }
  return { job: job.id, finished: finish(job, ready, minutes) }
}

async function finish(job: Job, ready: ReadyCard, minutes: number): Promise<void> {
  let outcome: Outcome
  try {
    outcome = await runClaude(ready, minutes * 60_000)
  } catch (error) {
    outcome = { details: error instanceof Error ? error.message : String(error) }
  }
  const answer = outcome.answer === undefined ? BROKEN : ready.answers[outcome.answer]
  saveJob({ ...job, finishedAt: new Date().toISOString(), answer, details: outcome.details })
}

function withLock<T>(work: () => T): T | typeof replies.busy {
  mkdirSync(paths.jobs(), { recursive: true })
  const lock = join(paths.jobs(), 'lock')
  try {
    mkdirSync(lock)
  } catch {
    // The lock is only held for a moment, so an old one was left by a crash.
    if (Date.now() - (statSync(lock, { throwIfNoEntry: false })?.mtimeMs ?? 0) > 30_000) {
      try { rmdirSync(lock) } catch { /* another copy cleared it first */ }
    }
    return replies.busy
  }
  try {
    return work()
  } finally {
    rmdirSync(lock)
  }
}
