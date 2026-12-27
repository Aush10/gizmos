import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { answersFor } from '../src/cards/answers.ts'
import { approvedCard, approvedFor, switchOff } from '../src/cards/approvals.ts'
import { cardNames, readCard } from '../src/cards/cardStore.ts'
import { checkCard } from '../src/cards/checkCard.ts'
import { readSettings, saveSettings } from '../src/settings.ts'
import { setUp, starter, switchOn } from './setUp.ts'

test('starter cards are valid and start switched off', () => {
  setUp()
  assert.ok(cardNames().length > 0)
  for (const name of cardNames()) {
    assert.ok(Object.keys(answersFor(readCard(name))).length > 0)
    assert.equal(approvedCard(name), undefined)
  }
})

test('an approved card is listed only for the AI it names, until it is switched off', () => {
  setUp()
  switchOn()
  assert.deepEqual(approvedFor('codex').map(card => card.name), [starter])
  assert.deepEqual(approvedFor('grok'), [])
  switchOff(starter)
  assert.deepEqual(approvedFor('codex'), [])
})

for (const [what, file, from, to] of [
  ['the words', `cards/${starter}.json`, 'Only look', 'Go ahead'],
  ['an answer', 'answers.json', 'No files have changed.', 'Delete everything.'],
]) {
  test(`changing ${what} switches the card off`, () => {
    const { home } = setUp()
    switchOn()
    const path = join(home, file)
    writeFileSync(path, readFileSync(path, 'utf8').replace(from, to))
    assert.equal(approvedCard(starter), undefined)
  })
}

test('pointing the folder somewhere else switches the card off', () => {
  const { home } = setUp()
  switchOn()
  saveSettings({ ...readSettings(), folders: { gizmo: home } })
  assert.equal(approvedCard(starter), undefined)
})

test('damaged, sneaky or over-powered cards are refused', () => {
  setUp()
  const good = readCard(starter)
  for (const change of [
    { name: '../approvals' }, { access: 'anything' }, { words: 'look\u200bhere' }, { words: 'look\u202ehere' },
    { words: '' }, { answers: [] }, { extra: 1 }, { minutesBetween: 0 }, { purpose: 'one\ntwo' },
  ]) assert.throws(() => checkCard({ ...good, ...change }), JSON.stringify(change))
})
