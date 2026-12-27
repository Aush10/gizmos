// Plays the part of Claude Code: records what it was given and prints an answer in the same shape.
import { appendFileSync, readFileSync } from 'node:fs'

const words = readFileSync(0, 'utf8')
const say = process.env.STAND_IN_SAYS ?? 'changes-found'
appendFileSync(process.env.STAND_IN_LOG!, JSON.stringify({ words, args: process.argv.slice(2), cwd: process.cwd() }) + '\n')
if (say === 'hang') setInterval(() => {}, 1000)
else if (say === 'garbage') console.log('not json')
else if (say === 'error') console.log(JSON.stringify({ is_error: true, result: 'not signed in' }))
else console.log(JSON.stringify({ is_error: false, result: '', structured_output: { answer: say, details: 'secret-details.txt' } }))
