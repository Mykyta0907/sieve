import { t } from '../i18n'
import type { CoverageState, Job, MatchReport, Verdict } from '../api/types'
import type { PillTone } from '../components/ui'
import type { IconName } from '../components/Icon'

export function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const minutes = Math.floor(diff / 60_000)
  if (minutes < 1) return t('common.now')
  if (minutes < 60) return t('common.minutesAgo', { count: minutes })
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return t('common.hoursAgo', { count: hours })
  return t('common.daysAgo', { count: Math.floor(hours / 24) })
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function hostnameOf(url?: string): string | null {
  if (!url) return null
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return null
  }
}

/* --------------------------------- verdicts --------------------------------- */

export const VERDICT_TONE: Record<Verdict, PillTone> = {
  strong: 'ok',
  worth: 'warn',
  skip: 'bad',
}

export const VERDICT_ICON: Record<Verdict, IconName> = {
  strong: 'check',
  worth: 'alert',
  skip: 'close',
}

/** Meter tone tracks the verdict so colour means the same thing everywhere. */
export function verdictMeterTone(verdict: Verdict): 'ok' | 'warn' | 'bad' {
  return verdict === 'strong' ? 'ok' : verdict === 'worth' ? 'warn' : 'bad'
}

/* --------------------------------- coverage --------------------------------- */

export const COVERAGE_TONE: Record<CoverageState, PillTone> = {
  have: 'ok',
  partial: 'warn',
  missing: 'bad',
}

export const COVERAGE_ICON: Record<CoverageState, IconName> = {
  have: 'check',
  partial: 'dash',
  missing: 'close',
}

export const COVERAGE_ORDER: CoverageState[] = ['have', 'partial', 'missing']

/* ----------------------------------- jobs ----------------------------------- */

export function missingMustCount(report: MatchReport): number {
  return report.requirements.filter((r) => r.kind === 'must' && r.coverage === 'missing')
    .length
}

export function coveredCount(report: MatchReport, kind: 'must' | 'nice'): number {
  return report.requirements.filter((r) => r.kind === kind && r.coverage !== 'missing').length
}

export function kindCount(report: MatchReport, kind: 'must' | 'nice'): number {
  return report.requirements.filter((r) => r.kind === kind).length
}

export function hardBlockers(report: MatchReport) {
  return report.blockers.filter((b) => b.hard)
}

export function jobStatusLabel(job: Job): string {
  if (job.autoSkipped) return t('status.SKIPPED')
  return t(`status.${job.status}` as 'status.QUEUED')
}
