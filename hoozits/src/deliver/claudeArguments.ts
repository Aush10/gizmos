// How a run of Claude is held to one look-only job.
import type { ReadyCard } from '../cards/approvals.ts'

export function claudeArguments(ready: ReadyCard): string[] {
  const answer = {
    type: 'object',
    properties: { answer: { type: 'string', enum: Object.keys(ready.answers) }, details: { type: 'string' } },
    required: ['answer', 'details'],
    additionalProperties: false,
  }
  return [
    '--print',
    '--output-format', 'json',
    '--json-schema', JSON.stringify(answer),
    // No settings files, so permission given elsewhere on this computer doesn't carry over.
    '--restricted',
    '--tools', 'Bash,PowerShell,Read,Glob,Grep',
    // Anything beyond reading is refused, not asked about.
    '--permission-mode', 'dontAsk',
    '--permission-prompts', 'none',
    // No tool servers, so one hoozit can't set off another.
    '--strict-mcp-config',
    '--mcp-config', '{"mcpServers":{}}',
    // Other Claude sessions can message each other by default. This run takes only the stored words.
    '--settings', '{"crossSessionInbound":"refuse"}',
  ]
}
