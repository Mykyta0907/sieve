import { useEffect, useRef, useState } from 'react'
import { useTheme } from '../../app/theme'
import { t } from '../../i18n'
import { errorMessage } from '../../lib/errors'
import { GOOGLE_CLIENT_ID, mountGoogleButton, startGoogleRedirect } from '../../lib/google-identity'
import { closeSignIn, signInWithGoogle, useAppState } from '../../store/store'
import { Button } from '../ui/button'
import { IconButton } from '../ui/icon-button'

const BUTTON_WIDTH = 280

export function SignInDialog() {
  const { signInOpen } = useAppState()
  const theme = useTheme()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const buttonRef = useRef<HTMLDivElement>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (signInOpen && !dialog.open) dialog.showModal()
    if (!signInOpen && dialog.open) dialog.close()
  }, [signInOpen])

  useEffect(() => {
    const parent = buttonRef.current
    if (!signInOpen || !parent || !GOOGLE_CLIENT_ID) return

    mountGoogleButton(parent, {
      dark: theme === 'dark',
      width: BUTTON_WIDTH,
      onCredential: (idToken) => {
        setError(null)
        signInWithGoogle(idToken).catch((err: unknown) => setError(errorMessage(err)))
      },
    }).catch((err: unknown) => setError(errorMessage(err)))
  }, [signInOpen, theme])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="sign-in-title"
      className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-lg border border-gray-200 bg-white p-6 text-gray-900 shadow-lg backdrop:bg-black/50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100"
      onClose={() => {
        setError(null)
        closeSignIn()
      }}
    >
      <div className="flex flex-col items-center gap-5 text-center">
        <IconButton
          className="self-end -mb-3"
          icon="close"
          label={t('common.close')}
          onClick={closeSignIn}
        />
        <div>
          <h2 id="sign-in-title" className="text-lg font-semibold tracking-tight">
            {t('auth.title')}
          </h2>
          <p className="mt-2 text-sm text-gray-500 text-pretty dark:text-neutral-400">
            {t('auth.body')}
          </p>
        </div>
        {GOOGLE_CLIENT_ID ? (
          <>
            {/* GIS renders a light-scheme iframe; matching it keeps the iframe transparent on the dark page. */}
            <div ref={buttonRef} style={{ minHeight: 44, minWidth: BUTTON_WIDTH, colorScheme: 'light' }} />
            <div className="flex flex-col items-center gap-2">
              <p className="text-xs text-gray-500 dark:text-neutral-400">{t('auth.redirectHint')}</p>
              <Button variant="ghost" size="sm" onClick={startGoogleRedirect}>
                {t('auth.redirect')}
              </Button>
            </div>
          </>
        ) : (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {t('auth.notConfigured.body')}
          </p>
        )}
        {error ? (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        ) : null}
      </div>
    </dialog>
  )
}
