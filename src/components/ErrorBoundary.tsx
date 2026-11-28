import { Component, type ErrorInfo, type ReactNode } from 'react'
import { t } from '../i18n'
import { Button } from './ui/button'
import { EmptyState } from './ui/empty-state'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  failed: boolean
}

/*
 * Last-resort net for render-time crashes (e.g. a malformed report from the
 * backend). Event-handler and async errors never reach it — those go through
 * toasts in the store.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { failed: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[sieve] render crashed', error, info.componentStack)
  }

  render() {
    if (!this.state.failed) return this.props.children

    return (
      <div className="min-h-screen grid place-items-center">
        <EmptyState
          icon="alert"
          title={t('common.errorFallback')}
          body={t('common.errorBoundary.body')}
          action={
            <Button variant="primary" onClick={() => window.location.reload()}>
              {t('common.errorBoundary.reload')}
            </Button>
          }
        />
      </div>
    )
  }
}
