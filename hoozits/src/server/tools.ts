// The tools an asking AI gets. There is deliberately no tool that approves or changes a hoozit.
import { allAnswers } from '../cards/answers.ts'
import { approvedFor } from '../cards/approvals.ts'
import { addCard, cardNames } from '../cards/cardStore.ts'
import { checkCard } from '../cards/checkCard.ts'
import { isRunning, readJob } from '../jostler/job.ts'
import { replies } from '../jostler/replies.ts'
import { startJob } from '../jostler/startJob.ts'

type Input = Record<string, unknown>
export type Tool = { name: string; description: string; inputSchema: object; annotations: object; run: (input: Input, asker: string) => string }

const text = { type: 'string' }
const takes = (properties: object) => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false })

export const tools: Tool[] = [
  {
    name: 'list_hoozits',
    description: 'List the hoozits (prewritten jobs for another AI) that the user has switched on for you.',
    inputSchema: takes({}),
    annotations: { readOnlyHint: true },
    run: (_input, asker) => approvedFor(asker).map(card => `${card.name}: ${card.purpose}`).join('\n') || 'No hoozits are switched on for you yet.',
  },
  {
    name: 'ask_hoozit',
    description: 'Send one hoozit by name. The other AI gets words the user already approved; you cannot add to them. Returns a ticket for check_hoozit.',
    inputSchema: takes({ name: text }),
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
    run: (input, asker) => {
      const started = startJob(String(input.name), asker)
      if ('refused' in started) return started.refused
      started.finished.catch(error => console.error(error))
      return `Started. Ticket: ${started.ticket}`
    },
  },
  {
    name: 'check_hoozit',
    description: 'Get the answer for a ticket from ask_hoozit. Most take under a few minutes.',
    inputSchema: takes({ ticket: text }),
    annotations: { readOnlyHint: true },
    run: (input, asker) => {
      const job = readJob(String(input.ticket))
      if (!job || job.asker !== asker) return replies.noTicket
      return job.reply ?? (isRunning(job) ? replies.running : replies.broken)
    },
  },
  {
    name: 'suggest_hoozit',
    description: 'Suggest a new look-only hoozit for the user to read and approve. It does nothing until they switch it on. Pick answers from: '
      + 'done, nothing-to-do, yes, no, check-passed, check-failed, file-not-found, needs-user, could-not-finish.',
    inputSchema: takes({ name: text, purpose: text, folder: text, words: text, answers: { type: 'array', items: text } }),
    annotations: { readOnlyHint: false, destructiveHint: false },
    run: (input, asker) => {
      const { name, purpose, folder, words, answers } = input
      const card = checkCard({ name, purpose, askers: [asker], receiver: 'claude', folder, words, access: 'look-only', answers, minutesBetween: 5 })
      const unknown = card.answers.find(answer => !Object.hasOwn(allAnswers(), answer))
      if (unknown) throw new Error(`there is no canned answer called ${unknown}`)
      if (cardNames().includes(card.name)) throw new Error('that name is taken')
      addCard(card)
      return 'Suggested. The user has to approve it in the hoozits admin menu before it can be used.'
    },
  },
]
