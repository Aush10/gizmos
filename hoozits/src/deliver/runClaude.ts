// Starts a fresh Claude in the card's folder, gives it the stored words and waits for its answer.
import { spawn } from 'node:child_process'
import { statSync } from 'node:fs'
import type { ReadyCard } from '../cards/approvals.ts'
import { readSettings } from '../settings.ts'
import { claudeArguments } from './claudeArguments.ts'
import { findClaude } from './findClaude.ts'
import { readClaudeOutput } from './readClaudeOutput.ts'

/** No answer means the hoozit broke. */
export type Outcome = { answer?: string; details: string }

/** Throws if the folder or Claude itself is missing, so the asking AI isn't told that it was sent. */
export function checkReady(ready: ReadyCard): void {
  if (!statSync(ready.folder, { throwIfNoEntry: false })?.isDirectory()) throw new Error(`The folder ${ready.folder} wasn't found.`)
  if (!readSettings().claudeCommand) findClaude()
}

export async function runClaude(ready: ReadyCard, timeout: number): Promise<Outcome> {
  const [program, ...first] = readSettings().claudeCommand ?? findClaude()
  const output = await collect(program, [...first, ...claudeArguments(ready)], ready.folder, ready.card.words, timeout)
  return readClaudeOutput(output, Object.keys(ready.answers))
}

function collect(program: string, args: string[], cwd: string, words: string, timeout: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(program, args, { cwd, windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] })
    const giveUp = setTimeout(() => {
      child.kill()
      reject(new Error('Claude took too long and was stopped.'))
    }, timeout)
    let out = ''
    let problems = ''
    child.stdout.setEncoding('utf8').on('data', chunk => { out += chunk })
    child.stderr.setEncoding('utf8').on('data', chunk => { problems = (problems + chunk).slice(-2000) })
    child.on('error', error => {
      clearTimeout(giveUp)
      reject(new Error(`Claude could not be started: ${error.message}`))
    })
    child.on('close', () => {
      clearTimeout(giveUp)
      if (out.trim()) resolve(out)
      else reject(new Error(`Claude gave no answer. ${problems}`.trim()))
    })
    child.stdin.on('error', () => { /* Claude closed early; the close event reports it */ })
    child.stdin.end(words)
  })
}
