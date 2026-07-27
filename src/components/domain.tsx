import type { CoverageState, Job, Verdict } from '../api/types'
import { t, tKey } from '../i18n'
import { COVERAGE_ICON, COVERAGE_TONE, VERDICT_ICON, VERDICT_TONE } from '../lib/format'
import { Pill } from './ui'

/**
 * Domain-specific status vocabulary. Everything here pairs colour with an icon
 * and a text label, so nothing is carried by hue alone.
 */

export function VerdictPill({ verdict }: { verdict: Verdict }) {
  return (
    <Pill tone={VERDICT_TONE[verdict]} icon={VERDICT_ICON[verdict]}>
      {tKey(`verdict.${verdict}`)}
    </Pill>
  )
}

export function CoveragePill({
  coverage,
  short = false,
}: {
  coverage: CoverageState
  short?: boolean
}) {
  return (
    <Pill tone={COVERAGE_TONE[coverage]} icon={COVERAGE_ICON[coverage]}>
      {tKey(short ? `coverage.${coverage}.short` : `coverage.${coverage}`)}
    </Pill>
  )
}

/** Queue state for a row. Auto-skipped outranks the raw status. */
export function JobStatusPill({ job }: { job: Job }) {
  if (job.autoSkipped) {
    return (
      <Pill tone="neutral" icon="filter" title={job.autoSkipped.ruleLabel}>
        {t('status.SKIPPED')}
      </Pill>
    )
  }
  switch (job.status) {
    case 'QUEUED':
      return (
        <Pill tone="neutral" icon="clock">
          {t('status.QUEUED')}
        </Pill>
      )
    case 'PROCESSING':
      return (
        <Pill tone="accent" icon="spinner">
          {job.stage ? tKey(`stage.${job.stage}`) : t('status.PROCESSING')}
        </Pill>
      )
    case 'FAILED':
      return (
        <Pill tone="bad" icon="alert">
          {t('status.FAILED')}
        </Pill>
      )
    case 'DONE':
      return job.report ? <VerdictPill verdict={job.report.verdict} /> : null
  }
}
