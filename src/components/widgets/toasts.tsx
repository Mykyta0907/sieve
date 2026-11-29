import { t } from '../../i18n'
import { cx } from '../../lib/cx'
import { dismissToast, useAppState } from '../../store/store'
import { IconButton } from '../ui/icon-button'

export function Toasts() {
  const { toasts } = useAppState()

  return (
    <div
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-2 pointer-events-none"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="flex items-center gap-3 py-2 pr-2 pl-4 bg-gray-100 border border-gray-300 rounded-full shadow-lg text-sm pointer-events-auto motion-safe:animate-[toast-in_190ms_ease-out] dark:bg-neutral-800 dark:border-neutral-600"
        >
          <span
            className={cx(
              'size-1.5 rounded-full flex-none',
              toast.tone === 'ok' && 'bg-green-500',
              toast.tone === 'bad' && 'bg-red-500',
              toast.tone === 'neutral' && 'bg-gray-400',
            )}
          />
          <span>{toast.message}</span>
          {toast.action ? (
            <button
              type="button"
              className="inline-flex items-center justify-center gap-2 rounded-md font-medium h-8 px-3 text-sm bg-transparent text-gray-500 hover:bg-gray-200 hover:text-gray-900 dark:text-neutral-400 dark:hover:bg-neutral-700 dark:hover:text-neutral-100"
              onClick={() => {
                toast.action?.run()
                dismissToast(toast.id)
              }}
            >
              {toast.action.label}
            </button>
          ) : (
            <IconButton
              icon="close"
              label={t('common.dismiss')}
              onClick={() => dismissToast(toast.id)}
            />
          )}
        </div>
      ))}
    </div>
  )
}
