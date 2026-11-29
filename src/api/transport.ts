import { API_BASE_URL } from './http'
import type { ConnectionState, JobEvent } from './types'

export interface Transport {
  /** Opens the socket and authorises it with the access token; reconnects on drops. */
  start(token: string): void
  stop(): void
  subscribe(listener: (event: JobEvent) => void): () => void
  getState(): ConnectionState
  onStateChange(listener: (state: ConnectionState) => void): () => void
}

const RECONNECT_BASE_MS = 500
const RECONNECT_MAX_MS = 15_000

const CLOSE_POLICY_VIOLATION = 1008

const EVENT_TYPES = new Set<string>([
  'job.queued',
  'job.stage',
  'job.done',
  'job.failed',
  'job.auto_skipped',
])

export function jobsSocketUrl(base: string): string {
  const url = new URL('/jobs', base)
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:'
  return url.toString()
}

type SocketMessage = { kind: 'auth.ok' } | { kind: 'event'; event: JobEvent } | null

function parseSocketMessage(raw: unknown): SocketMessage {
  if (typeof raw !== 'string') return null

  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    return null
  }

  if (typeof data !== 'object' || data === null) return null
  const { type } = data as { type?: unknown }
  if (type === 'auth.ok') return { kind: 'auth.ok' }
  if (typeof type !== 'string' || !EVENT_TYPES.has(type)) return null

  return { kind: 'event', event: data as JobEvent }
}

function createWebSocketTransport(url: string): Transport {
  const eventListeners = new Set<(event: JobEvent) => void>()
  const stateListeners = new Set<(state: ConnectionState) => void>()

  let state: ConnectionState = 'closed'
  let socket: WebSocket | undefined
  let token: string | undefined
  let attempt = 0
  let retryTimer: number | undefined

  const setState = (next: ConnectionState) => {
    if (state === next) return
    state = next
    for (const listener of stateListeners) listener(state)
  }

  const connect = () => {
    if (token === undefined) return
    const authToken = token

    setState('connecting')
    const ws = new WebSocket(url)
    socket = ws

    // Browsers cannot set headers on a WebSocket, so the backend expects the
    // token as the first message and answers `auth.ok` — only then is it live.
    ws.addEventListener('open', () => {
      ws.send(JSON.stringify({ event: 'auth', data: { token: authToken } }))
    })

    ws.addEventListener('message', (message: MessageEvent<unknown>) => {
      const parsed = parseSocketMessage(message.data)
      if (!parsed) {
        console.warn('[sieve] ignoring unrecognised socket payload', message.data)
        return
      }
      if (parsed.kind === 'auth.ok') {
        attempt = 0
        setState('open')
        return
      }
      for (const listener of eventListeners) listener(parsed.event)
    })

    ws.addEventListener('close', (closed: CloseEvent) => {
      // `stop()` or a newer `start()` replaced this socket — nothing to do.
      if (socket !== ws) return
      setState('closed')

      if (closed.code === CLOSE_POLICY_VIOLATION) {
        console.error(
          `[sieve] socket rejected by ${url} (code 1008: ${closed.reason || 'no reason'}) — ` +
            'the frontend origin does not match CORS_ORIGIN, or the access token is invalid.',
        )
        return
      }

      const delay = Math.min(RECONNECT_BASE_MS * 2 ** attempt, RECONNECT_MAX_MS)
      attempt += 1
      window.clearTimeout(retryTimer)
      retryTimer = window.setTimeout(connect, delay)
    })
  }

  const stop = () => {
    token = undefined
    window.clearTimeout(retryTimer)
    const previous = socket
    socket = undefined
    previous?.close()
    setState('closed')
  }

  return {
    start: (nextToken) => {
      stop()
      token = nextToken
      attempt = 0
      connect()
    },
    stop,
    subscribe: (listener) => {
      eventListeners.add(listener)
      return () => eventListeners.delete(listener)
    },
    getState: () => state,
    onStateChange: (listener) => {
      stateListeners.add(listener)
      return () => stateListeners.delete(listener)
    },
  }
}

export const transport: Transport = createWebSocketTransport(jobsSocketUrl(API_BASE_URL))

export { API_BASE_URL }
