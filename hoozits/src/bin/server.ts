// What Codex starts. Reads one message per line and writes one answer per line.
// Usage: node server.ts <who is asking>
import { createInterface } from 'node:readline'
import { addStarters } from '../cards/cardStore.ts'
import { isName } from '../cards/checkCard.ts'
import { handleMessage } from '../server/handleMessage.ts'

const asker = process.argv[2]
if (!isName(asker)) {
  console.error('Say who is asking, for example: node server.ts codex')
  process.exit(1)
}
addStarters()

for await (const line of createInterface({ input: process.stdin })) {
  if (!line.trim()) continue
  let answer: object | undefined
  try {
    answer = handleMessage(JSON.parse(line), asker)
  } catch {
    answer = { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Could not read that message' } }
  }
  if (answer) process.stdout.write(JSON.stringify(answer) + '\n')
}
