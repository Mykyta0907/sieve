import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react'
import { useId } from 'react'
import { Icon, type IconName } from '../Icon'
import { cx } from '../../lib/cx'

/* ---------------------------------- button ---------------------------------- */

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'

const BUTTON_VARIANT: Record<ButtonVariant, string> = {
  primary:
    'bg-amber-500 text-amber-950 font-semibold hover:bg-amber-400 active:bg-amber-600',
  secondary:
    'bg-gray-100 border border-gray-300 text-gray-900 hover:bg-gray-200 hover:border-gray-400 dark:bg-neutral-800 dark:border-neutral-700 dark:text-neutral-100 dark:hover:bg-neutral-700 dark:hover:border-neutral-600',
  ghost:
    'bg-transparent text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100',
  danger:
    'bg-transparent border border-red-300 text-red-600 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950',
}

const BUTTON_SIZE: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-8 px-3 text-sm',
  md: 'h-9 px-4 text-sm',
  lg: 'h-11 px-5 text-base',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: 'sm' | 'md' | 'lg'
  icon?: IconName
  /** Swaps the icon for a spinner and disables the control. */
  loading?: boolean
}

export function Button({
  variant = 'secondary',
  size = 'md',
  icon,
  loading = false,
  disabled,
  children,
  className,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-md font-medium whitespace-nowrap transition-colors duration-150 ease-out disabled:opacity-45 disabled:cursor-not-allowed',
        BUTTON_VARIANT[variant],
        BUTTON_SIZE[size],
        className,
      )}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? (
        <Icon name="spinner" className="animate-spin motion-reduce:animate-none" />
      ) : icon ? (
        <Icon name={icon} />
      ) : null}
      {children}
    </button>
  )
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconName
  /** Required: an icon-only control has no visible text to name it. */
  label: string
}

export function IconButton({ icon, label, className, ...rest }: IconButtonProps) {
  return (
    <button
      type="button"
      className={cx(
        'inline-flex items-center justify-center size-8 rounded-md text-gray-500 transition-colors duration-150 ease-out hover:bg-gray-100 hover:text-gray-900 disabled:opacity-45 disabled:cursor-not-allowed dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100',
        className,
      )}
      title={label}
      {...rest}
    >
      <Icon name={icon} />
      <span className="sr-only">{label}</span>
    </button>
  )
}

/* ----------------------------------- pill ----------------------------------- */

export type PillTone = 'neutral' | 'ok' | 'warn' | 'bad' | 'accent'

const PILL_TONE: Record<PillTone, string> = {
  neutral: 'bg-gray-100 border-gray-200 text-gray-600 dark:bg-neutral-800 dark:border-neutral-700 dark:text-neutral-300',
  ok: 'bg-green-50 border-green-200 text-green-700 dark:bg-green-950 dark:border-green-900 dark:text-green-400',
  warn: 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950 dark:border-amber-900 dark:text-amber-400',
  bad: 'bg-red-50 border-red-200 text-red-700 dark:bg-red-950 dark:border-red-900 dark:text-red-400',
  accent: 'bg-blue-50 border-blue-200 text-blue-700 dark:bg-blue-950 dark:border-blue-900 dark:text-blue-400',
}

interface PillProps {
  tone?: PillTone
  icon?: IconName
  mono?: boolean
  children: ReactNode
  className?: string
  title?: string
}

/** Status is colour + icon + label. Never colour alone. */
export function Pill({ tone = 'neutral', icon, mono, children, className, title }: PillProps) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 text-xs font-medium leading-none whitespace-nowrap',
        PILL_TONE[tone],
        mono && 'font-mono text-[0.6875rem] tracking-wide',
        className,
      )}
      title={title}
    >
      {icon ? <Icon name={icon} size={12} /> : null}
      {children}
    </span>
  )
}

/* ---------------------------------- panel ----------------------------------- */

interface PanelProps {
  title?: ReactNode
  description?: ReactNode
  actions?: ReactNode
  flush?: boolean
  children: ReactNode
  className?: string
  headingLevel?: 2 | 3
}

export function Panel({
  title,
  description,
  actions,
  flush,
  children,
  className,
  headingLevel = 2,
}: PanelProps) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  return (
    <section
      className={cx(
        'bg-white border border-gray-200 rounded-lg dark:bg-neutral-900 dark:border-neutral-800',
        className,
      )}
    >
      {title ? (
        <header className="flex items-start justify-between gap-4 px-5 py-4 border-b border-gray-200 dark:border-neutral-800">
          <div>
            <Heading className="text-base font-semibold">{title}</Heading>
            {description ? (
              <p className="mt-1 text-sm text-gray-500 max-w-[60ch] dark:text-neutral-400">
                {description}
              </p>
            ) : null}
          </div>
          {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
        </header>
      ) : null}
      <div className={cx(!flush && 'p-5')}>{children}</div>
    </section>
  )
}

/* ---------------------------------- fields ---------------------------------- */

interface FieldProps {
  label: string
  hint?: ReactNode
  /** Hides the label visually while keeping it for assistive tech. */
  hideLabel?: boolean
  children: (id: string) => ReactNode
  className?: string
}

export function Field({ label, hint, hideLabel, children, className }: FieldProps) {
  const id = useId()
  return (
    <div className={cx('flex flex-col gap-2', className)}>
      <label
        className={cx(
          'text-sm font-medium text-gray-500 dark:text-neutral-400',
          hideLabel && 'sr-only',
        )}
        htmlFor={id}
      >
        {label}
      </label>
      {children(id)}
      {hint ? <p className="text-xs text-gray-400 dark:text-neutral-500">{hint}</p> : null}
    </div>
  )
}

const FIELD_CONTROL =
  'w-full h-9 rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-900 transition-colors duration-150 ease-out hover:border-gray-400 focus-visible:border-amber-500 focus-visible:outline-offset-1 dark:border-neutral-700 dark:bg-black dark:text-neutral-50 dark:hover:border-neutral-600'

export function Input({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cx(FIELD_CONTROL, className)} {...rest} />
}

export function Textarea({
  className,
  ...rest
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cx(FIELD_CONTROL, 'h-auto py-3 leading-snug font-sans resize-y', className)}
      {...rest}
    />
  )
}

export function Select({
  className,
  children,
  ...rest
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <span className="relative block">
      <select
        className={cx(FIELD_CONTROL, 'appearance-none pr-8 cursor-pointer', className)}
        {...rest}
      >
        {children}
      </select>
      <Icon
        name="chevron"
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-neutral-400"
        size={14}
      />
    </span>
  )
}

/* --------------------------------- page head ---------------------------------- */

interface PageHeadProps {
  title: string
  subtitle?: string
}

export function PageHead({ title, subtitle }: PageHeadProps) {
  return (
    <header className="flex items-end justify-between gap-4 flex-wrap">
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">{title}</h1>
        {subtitle ? (
          <p className="mt-1 text-sm text-gray-500 dark:text-neutral-400">{subtitle}</p>
        ) : null}
      </div>
    </header>
  )
}

/* ---------------------------------- empty ----------------------------------- */

interface EmptyStateProps {
  icon: IconName
  title: string
  body: string
  hint?: string
  action?: ReactNode
}

export function EmptyState({ icon, title, body, hint, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 text-center px-6 py-12">
      <span className="grid place-items-center size-11 rounded-lg bg-gray-100 border border-gray-200 text-gray-500 dark:bg-neutral-800 dark:border-neutral-700 dark:text-neutral-400">
        <Icon name={icon} size={20} />
      </span>
      <h3 className="text-base font-semibold">{title}</h3>
      <p className="text-sm text-gray-500 max-w-[46ch] text-pretty dark:text-neutral-400">{body}</p>
      {hint ? <p className="text-xs text-gray-400 dark:text-neutral-500">{hint}</p> : null}
      {action ? <div>{action}</div> : null}
    </div>
  )
}

/* ---------------------------------- savebar --------------------------------- */

interface SaveBarProps {
  message: string
  cancelLabel: string
  saveLabel: string
  saving?: boolean
  onCancel: () => void
  onSave: () => void
}

/** Sticky confirm bar for a dirty draft — one vocabulary for every editable form. */
export function SaveBar({
  message,
  cancelLabel,
  saveLabel,
  saving,
  onCancel,
  onSave,
}: SaveBarProps) {
  return (
    <div className="sticky bottom-4 z-20 flex items-center justify-between gap-4 py-3 pr-3 pl-5 bg-gray-100 border border-gray-300 rounded-lg shadow-lg motion-safe:animate-[savebar-in_190ms_ease-out] dark:bg-neutral-800 dark:border-neutral-600">
      <span className="text-sm text-gray-500 dark:text-neutral-400">{message}</span>
      <div className="flex gap-2">
        <Button variant="ghost" onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button variant="primary" loading={saving} onClick={onSave}>
          {saveLabel}
        </Button>
      </div>
    </div>
  )
}
