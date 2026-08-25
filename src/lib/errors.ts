import { t } from '../i18n'

/**
 * A response the backend rejected. `message` is already display-ready: Nest
 * sends human copy in the error body, so no client-side mapping is needed.
 * `status` is 0 when the request never reached the server.
 */
export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

/**
 * An endpoint the contract declares but the backend has not shipped — resume
 * storage, the ATS check and insights. Routes catch this to show a "not
 * connected yet" panel instead of a failure.
 */
export class NotImplementedError extends Error {
  readonly endpoint: string

  constructor(endpoint: string) {
    super(t('common.unavailable.body'))
    this.name = 'NotImplementedError'
    this.endpoint = endpoint
  }
}

export function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message
  return t('common.errorFallback')
}
