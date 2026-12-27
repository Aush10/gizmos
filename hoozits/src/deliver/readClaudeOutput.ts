// Pulls the picked answer out of what Claude printed. Anything unexpected counts as no answer.
import type { Outcome } from './runClaude.ts'

export function readClaudeOutput(output: string, allowed: string[]): Outcome {
  let result: Record<string, unknown>
  try {
    result = JSON.parse(output) as Record<string, unknown>
  } catch {
    return { details: `Claude's answer couldn't be read: ${output.slice(0, 2000)}` }
  }
  const picked = result.structured_output as { answer?: unknown; details?: unknown } | undefined
  if (result.is_error || typeof picked?.answer !== 'string' || !allowed.includes(picked.answer)) {
    return { details: `Claude didn't pick an answer. It said: ${String(result.result ?? '(nothing)')}` }
  }
  return { answer: picked.answer, details: typeof picked.details === 'string' ? picked.details : '' }
}
