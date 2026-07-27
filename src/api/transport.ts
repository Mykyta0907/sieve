import { mockServer } from './mock/server'
import { API_BASE_URL } from './client'
import type { ConnectionState, JobEvent } from './types'

/**
 * Push channel for job results.
 *
 * The Nest gateway will send exactly the `JobEvent` union over a WebSocket. The
 * mock emits the same events from the in-memory worker, so subscribers cannot
 * tell which one they are attached to.
 */
export interface Transport {
  subscribe(listener: (event: JobEvent) => void): () => void
  getState(): ConnectionState
  onStateChange(listener: (state: ConnectionState) => void): () => void
}

function createMockTransport(): Transport {
  let state: ConnectionState = 'connecting'
  const stateListeners = new Set<(state: ConnectionState) => void>()

  const setState = (next: ConnectionState) => {
    if (state === next) return
    state = next
    for (const listener of stateListeners) listener(state)
  }

  // A short handshake so the connecting state is a real thing the UI renders.
  setTimeout(() => setState('open'), 500)

  return {
    subscribe: (listener) => mockServer.subscribe(listener),
    getState: () => state,
    onStateChange: (listener) => {
      stateListeners.add(listener)
      return () => stateListeners.delete(listener)
    },
  }
}

/**
 * Real implementation, for when the gateway lands. Kept next to the mock so the
 * two stay in sync structurally.
 *
 * ```ts
 * const socket = new WebSocket(`${API_BASE_URL.replace(/^http/, 'ws')}/jobs`)
 * socket.onmessage = (e) => emit(JSON.parse(e.data) as JobEvent)
 * ```
 */
export const transport: Transport = createMockTransport()

export { API_BASE_URL }
