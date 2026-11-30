import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/button'
import { t } from '../i18n'
import { errorMessage } from '../lib/errors'
import { readGoogleRedirectResult } from '../lib/google-identity'
import { openSignIn, signInWithGoogle } from '../store/store'

/*
 * The redirect result is single-use (the stored state is consumed and the hash
 * is wiped), so the exchange runs once per page load and is shared by every
 * effect run — StrictMode mounts this route twice in dev.
 */
let redirectSignIn: Promise<void> | undefined

function completeRedirectSignIn(): Promise<void> {
  if (!redirectSignIn) {
    const hash = window.location.hash
    // Drop the token from the address bar/history right away.
    window.history.replaceState(null, '', window.location.pathname)
    redirectSignIn = (async () => signInWithGoogle(readGoogleRedirectResult(hash)))()
  }
  return redirectSignIn
}

export function AuthCallback() {
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function finish() {
      try {
        await completeRedirectSignIn()
        if (!cancelled) void navigate('/', { replace: true })
      } catch (err: unknown) {
        if (!cancelled) setError(errorMessage(err))
      }
    }
    void finish()
    return () => {
      cancelled = true
    }
  }, [navigate])

  return (
    <main className="grid min-h-dvh place-items-center bg-white p-6 text-center text-gray-900 dark:bg-black dark:text-neutral-100">
      {error ? (
        <div className="flex flex-col items-center gap-3">
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
          <Button
            variant="primary"
            onClick={() => {
              openSignIn()
              void navigate('/', { replace: true })
            }}
          >
            {t('auth.callback.back')}
          </Button>
        </div>
      ) : (
        <p role="status" className="text-sm text-gray-500 dark:text-neutral-400">
          {t('auth.callback.working')}
        </p>
      )}
    </main>
  )
}
