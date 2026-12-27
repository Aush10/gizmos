import assert from 'node:assert/strict'
import { realpathSync, rmSync } from 'node:fs'
import { test } from 'node:test'
import { addCard, readCard } from '../src/cards/cardStore.ts'
import { readJob, recentJobs } from '../src/jostler/job.ts'
import { replies } from '../src/jostler/replies.ts'
import { BROKEN, startJob } from '../src/jostler/startJob.ts'
import { received, setUp, starter, switchOn } from './setUp.ts'

async function run(name = starter) {
  const started = startJob(name, 'codex')
  assert.ok('finished' in started, JSON.stringify(started))
  await started.finished
  return readJob(started.job)!
}

test('Claude gets exactly the stored words, in the right folder, held to looking', async () => {
  const { log, project } = setUp()
  switchOn()
  const job = await run()
  const [got] = received(log)
  assert.equal(got.words, readCard(starter).words)
  assert.equal(realpathSync(got.cwd), realpathSync(project))
  assert.ok(got.args.includes('--restricted') && got.args.includes('dontAsk') && got.args.includes('--strict-mcp-config'))
  assert.deepEqual(JSON.parse(got.args[got.args.indexOf('--settings') + 1]), { crossSessionInbound: 'refuse' })
  const shape = JSON.parse(got.args[got.args.indexOf('--json-schema') + 1])
  assert.deepEqual(shape.properties.answer.enum, readCard(starter).answers)
  assert.match(job.answer!, /files have changed/)
  assert.equal(job.details, 'secret-details.txt')
})

for (const say of ['garbage', 'error', 'an-answer-not-on-the-card']) {
  test(`a bad answer (${say}) is reported as a broken hoozit`, async () => {
    setUp()
    process.env.STAND_IN_SAYS = say
    switchOn()
    assert.equal((await run()).answer, BROKEN)
  })
}

test('a run that hangs is stopped and reported as broken', async () => {
  setUp({ timeoutMinutes: 0.02 })
  process.env.STAND_IN_SAYS = 'hang'
  switchOn()
  const job = await run()
  assert.equal(job.answer, BROKEN)
  assert.match(job.details!, /too long/)
})

test('a missing Claude is reported as broken', async () => {
  setUp({ claudeCommand: ['/no/such/claude'] })
  switchOn()
  assert.match((await run()).details!, /could not be started/)
})

test('a folder that has gone is not reported as sent, and the user can see why', () => {
  const { project } = setUp()
  switchOn()
  rmSync(project, { recursive: true })
  assert.deepEqual(startJob(starter, 'codex'), { refused: replies.notSent })
  assert.match(recentJobs(1)[0].details!, /wasn't found/)
})

test('refused: not approved, wrong asker, unknown, paused', () => {
  const { log } = setUp()
  assert.deepEqual(startJob(starter, 'codex'), { refused: replies.unknown })
  switchOn()
  assert.deepEqual(startJob(starter, 'grok'), { refused: replies.unknown })
  assert.deepEqual(startJob('nope', 'codex'), { refused: replies.unknown })
  setUp({ paused: true })
  switchOn()
  assert.deepEqual(startJob(starter, 'codex'), { refused: replies.paused })
  assert.deepEqual(received(log), [])
})

test('asking twice is too soon, and a second hoozit in a busy folder waits', async () => {
  setUp()
  switchOn()
  addCard({ ...readCard(starter), name: 'second' })
  switchOn('second')
  const first = startJob(starter, 'codex')
  assert.deepEqual(startJob(starter, 'codex'), { refused: replies.tooSoon })
  assert.deepEqual(startJob('second', 'codex'), { refused: replies.busy })
  assert.ok('finished' in first)
  await first.finished
  assert.equal((await run('second')).hoozit, 'second')
})
