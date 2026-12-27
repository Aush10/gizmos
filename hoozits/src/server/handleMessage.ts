// Answers one MCP message. MCP is the standard way AI apps talk to local tools.
import { tools } from './tools.ts'

type Message = { id?: string | number; method?: string; params?: Record<string, unknown> }

const VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05']
const instructions = 'Hoozits sends prewritten, user-approved messages to another AI. List them, then send one by name. Nothing comes back about how the job went.'

export function handleMessage(message: Message, asker: string): object | undefined {
  if (message === null || typeof message !== 'object') return failure(null, -32600, 'Invalid request')
  // Messages without an id are notices, which need no answer.
  if (message.id === undefined || message.method === undefined) return undefined
  const { id, method, params = {} } = message
  if (method === 'initialize') {
    const wanted = String(params.protocolVersion)
    return success(id, {
      protocolVersion: VERSIONS.includes(wanted) ? wanted : VERSIONS[0],
      capabilities: { tools: {} }, serverInfo: { name: 'hoozits', version: '0.1.0' }, instructions,
    })
  }
  if (method === 'ping') return success(id, {})
  if (method === 'tools/list') return success(id, { tools: tools.map(({ run: _run, ...shown }) => shown) })
  if (method === 'tools/call') {
    const tool = tools.find(each => each.name === params.name)
    if (!tool) return failure(id, -32602, 'Unknown tool')
    try {
      return success(id, said(tool.run((params.arguments ?? {}) as Record<string, unknown>, asker)))
    } catch (error) {
      return success(id, { ...said(error instanceof Error ? error.message : String(error)), isError: true })
    }
  }
  return failure(id, -32601, 'Unknown method')
}

const said = (words: string) => ({ content: [{ type: 'text', text: words }] })
const success = (id: string | number, result: object) => ({ jsonrpc: '2.0', id, result })
const failure = (id: string | number | null, code: number, message: string) => ({ jsonrpc: '2.0', id, error: { code, message } })
