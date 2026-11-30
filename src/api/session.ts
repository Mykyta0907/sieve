import type { AuthSession } from './types'

const STORAGE_KEY = 'sieve.session'

function isSession(value: unknown): value is AuthSession {
  if (typeof value !== 'object' || value === null) return false
  const { accessToken, user } = value as { accessToken?: unknown; user?: unknown }
  if (typeof accessToken !== 'string' || accessToken === '') return false
  if (typeof user !== 'object' || user === null) return false
  const { id, email } = user as { id?: unknown; email?: unknown }
  return typeof id === 'string' && typeof email === 'string'
}

function readStored(): AuthSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    return isSession(parsed) ? parsed : null
  } catch {
    return null
  }
}

let current: AuthSession | null = readStored()

export function getSession(): AuthSession | null {
  return current
}

export function getToken(): string | null {
  return current?.accessToken ?? null
}

export function saveSession(session: AuthSession) {
  current = session
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
  } catch {
  }
}

export function clearSession() {
  current = null
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
  }
}

type UnauthorizedHandler = (rejectedToken: string) => void

let onUnauthorized: UnauthorizedHandler = () => {}

export function setUnauthorizedHandler(handler: UnauthorizedHandler) {
  onUnauthorized = handler
}

export function reportUnauthorized(rejectedToken: string) {
  onUnauthorized(rejectedToken)
}
