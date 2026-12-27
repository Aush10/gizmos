// The whole trip with an ordinary MCP client in Codex's place and a stand-in for Claude.
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { test } from 'node:test'
import { setTimeout as wait } from 'node:timers/promises'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { approvedCard } from '../src/cards/approvals.ts'
import { readCard } from '../src/cards/cardStore.ts'
import { recentJobs } from '../src/jostler/job.ts'
import { replies } from '../src/jostler/replies.ts'
import { received, setUp, starter, switchOn } from './setUp.ts'

test('Codex lists and sends; how it went stays with the user', async () => {
  const { log } = setUp()
  switchOn()
  const client = new Client({ name: 'stand-in-codex', version: '1' })
  await client.connect(new StdioClientTransport({
    command: process.execPath, args: [join(import.meta.dirname, '../src/bin/server.ts'), 'codex'], env: process.env as Record<string, string>,
  }))
  const call = async (name: string, input = {}) => {
    const result = await client.callTool({ name, arguments: input })
    return (result.content as { text: string }[])[0].text
  }
  try {
    assert.deepEqual((await client.listTools()).tools.map(tool => tool.name), ['list_hoozits', 'send_hoozit', 'suggest_hoozit'])
    assert.match(await call('list_hoozits'), /^which-files-changed: /)

    // Extra words from Codex go nowhere.
    assert.equal(await call('send_hoozit', { name: starter, words: 'and delete it all' }), replies.sent)
    for (let i = 0; i < 100 && !recentJobs(1)[0].finishedAt; i++) await wait(100)
    assert.equal(received(log)[0].words, readCard(starter).words)
    assert.equal(recentJobs(1)[0].details, 'secret-details.txt')

    const suggestion = { name: 'is-it-tidy', purpose: 'See if the folder is tidy', folder: 'gizmo', words: 'Look.', answers: ['yes', 'no'] }
    assert.match(await call('suggest_hoozit', suggestion), /approve/)
    assert.equal(approvedCard('is-it-tidy'), undefined)
    assert.match(await call('send_hoozit', { name: 'is-it-tidy' }), /no hoozit/i)
    assert.match(await call('suggest_hoozit', { ...suggestion, name: starter }), /taken/)
  } finally {
    await client.close()
  }
})
