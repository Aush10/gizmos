// Reading and writing JSON files. Writes go to a side file first, so a crash never leaves half a file.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

export function readJson(path: string): unknown {
  return JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''))
}

export function readJsonOr<T>(path: string, fallback: T): T {
  return existsSync(path) ? (readJson(path) as T) : fallback
}

export function writeJson(path: string, value: unknown): void {
  mkdirSync(dirname(path), { recursive: true })
  const side = `${path}.${process.pid}.tmp`
  writeFileSync(side, JSON.stringify(value, null, 2) + '\n')
  replace(side, path)
}

/** Windows refuses to replace a file while another program is reading it, so this tries again for a moment. */
function replace(side: string, path: string): void {
  for (let tries = 1; ; tries++) {
    try {
      return renameSync(side, path)
    } catch (error) {
      if (tries === 20) throw error
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 25)
    }
  }
}
