import { t } from '../i18n'

/** Best-effort human-readable message for a caught error, for toasts. */
export function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message
  return t('common.errorFallback')
}
