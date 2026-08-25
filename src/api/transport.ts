import { API_BASE_URL } from './http'
import type { ConnectionState, JobEvent } from './types'

export interface Transport {
  subscribe(listener: (event: JobEvent) => void): () => void
  getState(): ConnectionState
  onStateChange(listener: (state: ConnectionState) => void): () => void
}

const RECONNECT_BASE_MS = 500
const RECONNECT_MAX_MS = 15_000

/** Origin rejected by the gateway — reconnecting cannot fix a config mismatch. */
const CLOSE_POLICY_VIOLATION = 1008

const EVENT_TYPES = new Set<string>([
  'job.queued',
  'job.stage',
  'job.done',
  'job.failed',
  'job.auto_skipped',
])

/** `http://host` → `ws://host/jobs`, `https://host` → `wss://host/jobs`. */
export function jobsSocketUrl(base: string): string {
  const url = new URL('/jobs', base)
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:'
  return url.toString()
}

/**
 * The channel is server-to-client only and never replays, so anything missed
 * during a drop is gone. Callers re-read `GET /jobs` on every `open`.
 */
function parseJobEvent(raw: unknown): JobEvent | null {
  if (typeof raw !== 'string') return null

  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    return null
  }

  if (typeof data !== 'object' || data === null) return null
  const { type } = data as { type?: unknown }
  if (typeof type !== 'string' || !EVENT_TYPES.has(type)) return null

  return data as JobEvent
}

function createWebSocketTransport(url: string): Transport {
  const eventListeners = new Set<(event: JobEvent) => void>()
  const stateListeners = new Set<(state: ConnectionState) => void>()

  let state: ConnectionState = 'connecting'
  let attempt = 0
  let retryTimer: number | undefined

  const setState = (next: ConnectionState) => {
    if (state === next) return
    state = next
    for (const listener of stateListeners) listener(state)
  }

  const connect = () => {
    setState('connecting')
    const socket = new WebSocket(url)

    socket.addEventListener('open', () => {
      attempt = 0
      setState('open')
    })

    socket.addEventListener('message', (message: MessageEvent<unknown>) => {
      const event = parseJobEvent(message.data)
      if (!event) {
        console.warn('[sieve] ignoring unrecognised socket payload', message.data)
        return
      }
      for (const listener of eventListeners) listener(event)
    })

    // An 'error' is always followed by 'close', so reconnects hang off 'close'
    // alone and a failed connect cannot schedule two retries.
    socket.addEventListener('close', (closed: CloseEvent) => {
      setState('closed')

      if (closed.code === CLOSE_POLICY_VIOLATION) {
        console.error(
          `[sieve] socket rejected by ${url} (code 1008) — the frontend origin ` +
            'does not match CORS_ORIGIN on the backend.',
        )
        return
      }

      const delay = Math.min(RECONNECT_BASE_MS * 2 ** attempt, RECONNECT_MAX_MS)
      attempt += 1
      window.clearTimeout(retryTimer)
      retryTimer = window.setTimeout(connect, delay)
    })
  }

  connect()

  return {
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
