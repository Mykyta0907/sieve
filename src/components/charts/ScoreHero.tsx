import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'

export type MeterTone = 'ok' | 'warn' | 'bad' | 'accent'

const TONE_TRACK: Record<MeterTone, string> = {
  ok: 'bg-green-100 dark:bg-green-950',
  warn: 'bg-amber-100 dark:bg-amber-950',
  bad: 'bg-red-100 dark:bg-red-950',
  accent: 'bg-blue-100 dark:bg-blue-950',
}

const TONE_FILL: Record<MeterTone, string> = {
  ok: 'bg-green-500',
  warn: 'bg-amber-500',
  bad: 'bg-red-500',
  accent: 'bg-blue-500',
}

interface ScoreHeroProps {
  /** 0–100. */
  value: number
  label: string
  caption?: string
  tone: MeterTone
  /** Verdict pill, seniority chip — whatever qualifies the number. */
  aside?: ReactNode
}

/**
 * The single number a report leads with. One per view: a hero figure plus a
 * meter, not a gauge — a one-value donut is a two-slice pie.
 */
export function ScoreHero({ value, label, caption, tone, aside }: ScoreHeroProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)))
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline gap-3">
        <span className="text-5xl font-semibold leading-none tracking-tight">{clamped}</span>
        <span className="text-lg font-medium text-gray-500 dark:text-neutral-400">%</span>
        {aside ? <span className="ml-auto">{aside}</span> : null}
      </div>
      <Meter value={clamped} tone={tone} label={label} />
      <div>
        <p className="text-sm text-gray-500 dark:text-neutral-400">{label}</p>
        {caption ? (
          <p className="text-xs text-gray-400 max-w-[46ch] dark:text-neutral-500">{caption}</p>
        ) : null}
      </div>
    </div>
  )
}

interface MeterProps {
  value: number
  max?: number
  tone: MeterTone
  label: string
}

/** Bare meter for inline use, where the number is already stated nearby. */
export function Meter({ value, max = 100, tone, label }: MeterProps) {
  const pct = max === 0 ? 0 : Math.max(0, Math.min(100, (value / max) * 100))
  return (
    <div
      className={cx('relative h-1.5 rounded-full overflow-hidden', TONE_TRACK[tone])}
      role="meter"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-label={label}
    >
      <div
        className={cx(
          'h-full w-full origin-left rounded-full transition-transform duration-300 ease-out motion-reduce:transition-none',
          TONE_FILL[tone],
        )}
        style={{ transform: `scaleX(${pct / 100})` }}
      />
    </div>
  )
}
