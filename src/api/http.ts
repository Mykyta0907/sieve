import { t } from '../i18n'
import { ApiError } from '../lib/errors'

export const API_BASE_URL: string =
  import.meta.env.VITE_API_URL ?? 'http://localhost:3000'

/** Request init for a JSON body — the only content type the backend accepts. */
export function jsonBody(body: unknown): RequestInit {
  return {
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }
}

/**
 * Nest error bodies look like
 * `{ statusCode, message: string | string[], error }`. Validation failures put
 * one line per broken field in the array, so they get joined into a sentence.
 */
async function readErrorMessage(response: Response): Promise<string> {
  let body: unknown
  try {
    body = await response.json()
  } catch {
    return t('error.http', { status: response.status })
  }

  if (typeof body === 'object' && body !== null && 'message' in body) {
    const { message } = body
    if (typeof message === 'string' && message.trim()) return message
    if (Array.isArray(message)) {
      const lines = message.filter(
        (line): line is string => typeof line === 'string' && line.trim().length > 0,
      )
      if (lines.length > 0) return lines.join('. ')
    }
  }

  return t('error.http', { status: response.status })
}

async function send(path: string, init?: RequestInit): Promise<Response> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, init)
  } catch {
    // fetch only rejects below the HTTP layer: server down, DNS, blocked CORS
    // preflight. Any status the server did produce lands in the branch below.
    throw new ApiError(0, t('error.offline'))
  }

  if (!response.ok) throw new ApiError(response.status, await readErrorMessage(response))
  return response
}

/** A request whose success body is JSON. */
export async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await send(path, init)
  try {
    return (await response.json()) as T
  } catch {
    throw new ApiError(response.status, t('error.http', { status: response.status }))
  }
}

/** A request the backend answers with `204 No Content`. */
export async function requestVoid(path: string, init?: RequestInit): Promise<void> {
  await send(path, init)
}
